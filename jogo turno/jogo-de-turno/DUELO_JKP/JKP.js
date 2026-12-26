// Fase 3: lógica pura da partida isolada do DOM (testável com `node` puro).
// Fase 4: efeitos (bênçãos/maldições) sorteados a cada rodada e repassados
// a calcularDano(); UI nos slots #habilidadesJogador1/2 e no feedback.
// A tag do script em JKP.html virou <script type="module"> para permitir este import.
import {
  determinarVencedor,
  calcularDano,
  aplicarDano,
  estaEncerrado,
  sortearEfeitos,
  efeitosAtivos
} from './jogo-logica.mjs';

  document.addEventListener('DOMContentLoaded', function() {
    function voltarPaginaIniciala() {
      window.location.replace('../index.html');
    }
  
    let botaov = document.getElementById('voltar');
    if (botaov) {
      botaov.addEventListener('click', voltarPaginaIniciala);
    } else {
      console.error("Elemento com ID 'voltar' não encontrado.");
    }
  });
  // Função para voltar à página inicial (opcional)
  // puxar nome do jogador

  // ---- F5 (tarefa 5.3): guardas de partida -----------------------------
  // Ler um nome do localStorage com segurança: ausente, vazio ou storage
  // indisponível (ex.: modo privado) → null. Antes disso, o valor null era
  // escrito na tela como "null" e a partida seguia sem dados.
  function lerNomePartida(chave) {
    try {
      const valor = localStorage.getItem(chave);
      return typeof valor === 'string' && valor.trim() !== '' ? valor : null;
    } catch (erro) {
      return null;
    }
  }

  const jogador1Nome = lerNomePartida('jogador1');
  const jogador2Nome = lerNomePartida('jogador2');
  const partidaDisponivel = jogador1Nome !== null && jogador2Nome !== null;

  // F7 (backlog): nomes reais no feedback da rodada, com fallback para os
  // genéricos "Jogador 1"/"Jogador 2" quando o localStorage não tem nomes
  // (ausentes, vazios ou storage indisponível — casos em que o valor é null).
  const nomeExibido1 = jogador1Nome !== null ? jogador1Nome : 'Jogador 1';
  const nomeExibido2 = jogador2Nome !== null ? jogador2Nome : 'Jogador 2';

  if (!partidaDisponivel) {
    // Sem dados da partida → volta ao menu em vez de exibir "null".
    console.warn('Partida sem dados no localStorage — voltando ao menu.');
    window.location.replace('../index.html');
  } else {
    const nomeJogador1 = document.getElementById('nomejogador1');
    const nomeJogador2 = document.getElementById('nomejogador2');
    if (nomeJogador1) {
      nomeJogador1.innerText = jogador1Nome;
    }
    if (nomeJogador2) {
      nomeJogador2.innerText = jogador2Nome;
    }
  }
  //vida vLOR NO JS — Fase 3 (tarefa 3.2): sem <h4> injetado dentro do <span>
  // (modelo inválido em runtime, apontado no backlog). O HP é um texto simples
  // atualizado via textContent nos spans que já existem no HTML.
  const VIDA_INICIAL = 10;
  let vidaP1 = VIDA_INICIAL
  let vidaP2 = VIDA_INICIAL
  const vidaElemento1 = document.getElementById('hpPlayer1');
  const vidaElemento2 = document.getElementById('hpPlayer2');

  function atualizarHPs() {
    vidaElemento1.textContent = String(vidaP1);
    vidaElemento2.textContent = String(vidaP2);
  }
  atualizarHPs();

  


  //mapeando as teclas do teclado
  document.addEventListener('DOMContentLoaded', function() {
     // F5 (tarefa 5.3): sem dados de partida não há jogo. O redirecionamento
     // ao menu já foi disparado na carga do módulo; aqui nada é registrado
     // (sem listeners de teclado, sem UI de jogo, sem "null" na tela).
     if (!partidaDisponivel) {
       return;
     }
     // adicionando as imagens ao js
    const imagemDinamica1 = document.getElementById('imagemDinamica1'); // Certifique-se de que o ID está correto
    const imagemDinamica2 = document.getElementById('imagemDinamica2');
        let jogadaP1 = null;
        let jogadaP2 = null;
        // Placar de rodadas vencidas (reiniciado junto com as vidas em "Jogar novamente")
        let placarP1 = 0;
        let placarP2 = 0;
        // Estado da partida: após alguém chegar a 0 PV o teclado fica bloqueado
        // até o clique em "Jogar novamente".
        let partidaEncerrada = false;

        // Objeto para rastrear quais teclas estão sendo pressionadas
        let teclasPressionadas = {};

        // Imagens no estado inicial (mesmos srcs do HTML) — restauradas a cada
        // rodada resolvida e no reinício (tarefa 3.3).
        const IMAGEM_INICIAL1 = '../DUELO_JKP/IMAGENS_JKP/papelreal.png';
        const IMAGEM_INICIAL2 = '../DUELO_JKP/IMAGENS_JKP/tesourareal.png';

        // ---- UI de feedback/fim de partida criada em runtime ------------
        // Nenhum HTML foi alterado para isto (só a tag do script, permitida)
        // e nenhum CSS novo foi criado: estilos mínimos inline.
        const areaBotoes = document.getElementById('botaoVoltar');

        // F4: slots de efeitos por rodada — elementos já existentes no HTML
        // (#habilidadesJogador1/2); apenas texto via textContent, sem tocar
        // em HTML/CSS.
        const habilidadesJogador1 = document.getElementById('habilidadesJogador1');
        const habilidadesJogador2 = document.getElementById('habilidadesJogador2');

        const feedbackRodada = document.createElement('p');
        feedbackRodada.id = 'feedbackRodada';
        feedbackRodada.setAttribute('role', 'status');
        feedbackRodada.style.textAlign = 'center';
        feedbackRodada.style.fontWeight = 'bold';
        feedbackRodada.style.minHeight = '1.4em';
        feedbackRodada.style.margin = '6px 0';
        areaBotoes.insertBefore(feedbackRodada, areaBotoes.firstChild);

        const botaoJogarNovamente = document.createElement('button');
        botaoJogarNovamente.id = 'jogarNovamente';
        botaoJogarNovamente.type = 'button';
        botaoJogarNovamente.textContent = 'Jogar novamente';
        botaoJogarNovamente.style.display = 'none';
        areaBotoes.appendChild(botaoJogarNovamente);
        botaoJogarNovamente.addEventListener('click', reiniciarPartida);

        function exibirFeedback(texto) {
          feedbackRodada.textContent = texto;
        }

        // ---- F4: efeitos por rodada na UI (slots existentes + feedback) ----
        function exibirEfeitosSorteados(efeitosRodada) {
          habilidadesJogador1.textContent =
            `${efeitosRodada.p1.bencao.nome} (bênção) + ` +
            `${efeitosRodada.p1.maldicao.nome} (maldição)`;
          habilidadesJogador2.textContent =
            `${efeitosRodada.p2.bencao.nome} (bênção) + ` +
            `${efeitosRodada.p2.maldicao.nome} (maldição)`;
        }

        function limparEfeitosExibidos() {
          habilidadesJogador1.textContent = '';
          habilidadesJogador2.textContent = '';
        }

        // Quais dos efeitos sorteados AGIRAM neste resultado (regras da ajuda).
        function descreverEfeitosQueAgiram(resultado, efeitosRodada) {
          const ativos = efeitosAtivos(resultado, efeitosRodada);
          if (ativos.p1.length === 0 && ativos.p2.length === 0) {
            return 'Nenhum efeito agiu nesta rodada.';
          }
          const parte = (rotulo, lista) =>
            `${rotulo}: ${lista.length
              ? lista.map((efeito) => efeito.nome).join(', ')
              : 'nenhum'}`;
          return (
            `Efeitos que agiram — ${parte('Jogador 1', ativos.p1)} | ` +
            `${parte('Jogador 2', ativos.p2)}.`
          );
        }

        function resetarImagens() {
          imagemDinamica1.src = IMAGEM_INICIAL1;
          imagemDinamica2.src = IMAGEM_INICIAL2;
        }

        function encerrarPartida() {
          partidaEncerrada = true;
          const vencedor = estaEncerrado(vidaP1) ? 'Jogador 2' : 'Jogador 1';
          exibirFeedback(
            `FIM DE PARTIDA: ${vencedor} venceu! ` +
            `Placar final: ${placarP1} × ${placarP2}.`
          );
          botaoJogarNovamente.style.display = 'inline-block';
        }

        function reiniciarPartida() {
          vidaP1 = VIDA_INICIAL;
          vidaP2 = VIDA_INICIAL;
          placarP1 = 0;
          placarP2 = 0;
          partidaEncerrada = false;
          jogadaP1 = null;
          jogadaP2 = null;
          teclasPressionadas = {};
          atualizarHPs();
          resetarImagens();
          limparEfeitosExibidos(); // F4: nova partida sem efeitos na tela
          exibirFeedback('');
          botaoJogarNovamente.style.display = 'none';
        }

        // Função para verificar jogadas simultâneas (Fase 3: dano real, sem alert;
        // Fase 4: efeitos novos a cada rodada, sorteados antes do feedback)
        function verificarJogadas() {
          if (jogadaP1 && jogadaP2) {
            // Sorteio NOVO da rodada: 1 bênção + 1 maldição por jogador.
            const efeitosRodada = { p1: sortearEfeitos(), p2: sortearEfeitos() };
            exibirEfeitosSorteados(efeitosRodada);

            // Lógica pura importada de jogo-logica.mjs (regra do jokenpô + efeitos)
            const resultado = determinarVencedor(jogadaP1, jogadaP2);
            const { danoP1, danoP2 } = calcularDano(resultado, efeitosRodada);

            vidaP1 = aplicarDano(vidaP1, danoP1);
            vidaP2 = aplicarDano(vidaP2, danoP2);
            atualizarHPs();

            const efeitosTexto = descreverEfeitosQueAgiram(resultado, efeitosRodada);

            // Feedback visual da rodada (substitui os alerts)
            if (resultado === 'EMPATE') {
              const danoEmpate =
                danoP1 === 0 && danoP2 === 0
                  ? 'nenhum dano'
                  : `dano: Jogador 1 -${danoP1} PV, Jogador 2 -${danoP2} PV`;
              exibirFeedback(
                `Empate (${jogadaP1} × ${jogadaP2}) — ${danoEmpate}. ` +
                `${efeitosTexto} Placar: ${placarP1} × ${placarP2}.`
              );
            } else if (resultado === 'P1') {
              placarP1 += 1;
              const danoP1Extra =
                danoP1 > 0 ? ` Jogador 1 perdeu ${danoP1} PV.` : '';
              exibirFeedback(
                `${nomeExibido1} venceu a rodada (${jogadaP1} derrota ${jogadaP2})! ` +
                `Jogador 2 perdeu ${danoP2} PV.${danoP1Extra} ` +
                `${efeitosTexto} Placar: ${placarP1} × ${placarP2}.`
              );
            } else {
              placarP2 += 1;
              const danoP2Extra =
                danoP2 > 0 ? ` Jogador 2 perdeu ${danoP2} PV.` : '';
              exibirFeedback(
                `${nomeExibido2} venceu a rodada (${jogadaP2} derrota ${jogadaP1})! ` +
                `Jogador 1 perdeu ${danoP1} PV.${danoP2Extra} ` +
                `${efeitosTexto} Placar: ${placarP1} × ${placarP2}.`
              );
            }

            // Nova rodada: zera as jogadas e restaura as imagens ao inicial
            jogadaP1 = null;
            jogadaP2 = null;
            resetarImagens();

            if (estaEncerrado(vidaP1) || estaEncerrado(vidaP2)) {
              encerrarPartida();
            }
          }
        }

        // F5 (tarefa 5.2): teclas implementadas pelo jogo (W/A/D do P1,
        // I/J/L do P2 e T do contador). Só elas chamam preventDefault, para
        // a página não rolar durante a partida. As setas continuam fora do
        // código; a ajuda foi reconciliada na F7 e cita I/J/L corretamente.
        const TECLAS_DO_JOGO = new Set(['w', 'a', 'd', 'i', 'j', 'l', 't']);

        // ---- F5 (tarefa 5.1): contador de início de partida --------------
        // Antes: `timer = duracao, minutos, segundos` (vírgula inválida com
        // variáveis não declaradas → ReferenceError em módulo/estrito), o
        // setInterval nunca era limpo e era chamado de novo a cada keydown
        // enquanto a tecla 't' ficava marcada (intervalos duplicados — dívida
        // conhecida registrada na Fase 1). Agora: UM intervalo por contagem,
        // guardado em `idContagem` (fora do listener, senão seria recriado a
        // cada tecla) e limpo com `clearInterval` ao fim da contagem.
        let idContagem = null; // id do setInterval ativo (null = sem contagem)

        function timerSet(duracao, display) {
          if (idContagem !== null) {
            return; // contagem em andamento: NÃO reiniciar a cada keydown
          }
          let restante = duracao;
          const formatar = (valor) => String(valor).padStart(2, '0');
          const pintar = () => {
            display.textContent =
              formatar(Math.floor(restante / 60)) + ':' + formatar(restante % 60);
          };
          pintar();
          idContagem = setInterval(() => {
            restante -= 1;
            if (restante <= 0) {
              restante = 0;
              pintar();
              clearInterval(idContagem); // fim da contagem: zero intervalos órfãos
              idContagem = null;
              return;
            }
            pintar();
          }, 1000);
        }

        const durat = 3;
        // Destino: o <h3 id="contagem"> que o HTML já reserva para a contagem
        // (escrever no <div> #blocoContagem destruía o filho a cada pintura).
        const tela = document.getElementById('contagem');

        document.addEventListener('keydown', function(e) {
          // F5 (tarefa 5.2): ignora auto-repeat — segurar a tecla não gera
          // novos eventos de jogo (auto-repeat sem `e.repeat` já gerou dano
          // real indevido; dívida registrada no backlog da F4).
          if (e.repeat) {
            return;
          }
          // F5 (tarefa 5.2): as teclas do jogo não devem rolar a página.
          // F7: case-insensitive — com Shift o e.key vem maiúsculo ("W") e a
          // comparação direta não neutralizava o scroll (o resto do fluxo usa
          // e.key minúsculo e permanece idêntico).
          if (TECLAS_DO_JOGO.has(e.key.toLowerCase())) {
            e.preventDefault();
          }
          // Fase 3: partida encerrada (PV <= 0) — o teclado só reage de novo
          // após o clique em "Jogar novamente" (que limpa este estado).
          if (partidaEncerrada) {
            return;
          }
          teclasPressionadas[e.key] = true; // Marca a tecla como pressionada

          // O timer só inicia na TECLA 't' em si — não como efeito colateral
          // de outros keydowns enquanto 't' ficava marcada no objeto.
          if (e.key === 't') {
            timerSet(durat, tela);
          }
          
          // Jogador 1 (teclas W, A, D)
          if (teclasPressionadas['w']) {
            jogadaP1 = 'Tesoura';
            imagemDinamica1.src = "../DUELO_JKP/IMAGENS_JKP/tesourareal.png";
          } else if (teclasPressionadas['a']) {
            jogadaP1 = 'Papel';
            imagemDinamica1.src = "../DUELO_JKP/IMAGENS_JKP/papelreal.png";
          } else if (teclasPressionadas['d']) {
            jogadaP1 = 'Pedra';
            imagemDinamica1.src = "../DUELO_JKP/IMAGENS_JKP/pedrareal.png";
          }

          // Jogador 2 (teclas I, J, L)
          if (teclasPressionadas['i']) {
            jogadaP2 = 'Tesoura';
            imagemDinamica2.src = "../DUELO_JKP/IMAGENS_JKP/tesourareal.png";
          } else if (teclasPressionadas['j']) {
            jogadaP2 = 'Papel';
            imagemDinamica2.src = "../DUELO_JKP/IMAGENS_JKP/papelreal.png";
          } else if (teclasPressionadas['l']) {
            jogadaP2 = 'Pedra';
            imagemDinamica2.src = "../DUELO_JKP/IMAGENS_JKP/pedrareal.png";
          }

          // Verifica se ambos os jogadores já fizeram suas escolhas
          verificarJogadas();
        });

        document.addEventListener('keyup', function(e) {
          // F5 (tarefa 5.2): keyup funcional (restaurado na correção 1.1) —
          // libera a tecla para que ela não "jogue sozinha" nas rodadas seguintes.
          teclasPressionadas[e.key] = false; // Reseta o estado da tecla ao ser solta
        });

  });
  
  
 
  