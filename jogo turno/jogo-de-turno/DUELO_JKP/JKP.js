// Fase 8 — Modelo B1: novo ciclo de rodada (somente Implementador 2 / FCC).
// Máquina de estados da rodada: AGUARDANDO_INICIO → CONTAGEM_3S → JOGADA →
// SELECAO_EFEITOS → RESOLUCAO → FIM.
// Importa a lógica pura (contrato preservado: jogo-logica.mjs e os 47 testes).
import {
  determinarVencedor,
  calcularDano,
  aplicarDano,
  estaEncerrado,
  efeitosAtivos
} from './jogo-logica.mjs';
import {
  ESTADOS,
  criarCicloRodada,
  normalizarTecla
} from './ciclo-rodada.mjs';

document.addEventListener('DOMContentLoaded', function() {
  // ------------------------------------------------------------------
  // Guardas de partida (F5.3) — ausência de nomes volta ao menu sem "null".
  // ------------------------------------------------------------------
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

  const nomeExibido1 = jogador1Nome !== null ? jogador1Nome : 'Jogador 1';
  const nomeExibido2 = jogador2Nome !== null ? jogador2Nome : 'Jogador 2';

  if (!partidaDisponivel) {
    // A2: mensagem visível também no acesso direto sem dados no localStorage.
    const avisoSemDados = document.getElementById('avisoServidor');
    if (avisoSemDados) {
      avisoSemDados.textContent =
        'Defina os nomes dos jogadores na tela inicial antes de abrir a partida.';
    }
    console.warn('Partida sem dados no localStorage — voltando ao menu.');
    window.location.replace('../index.html');
    return;
  }

  const nomeJogador1El = document.getElementById('nomejogador1');
  const nomeJogador2El = document.getElementById('nomejogador2');
  if (nomeJogador1El) nomeJogador1El.innerText = jogador1Nome;
  if (nomeJogador2El) nomeJogador2El.innerText = jogador2Nome;

  // A1: aviso de servidor local quando rodando via file:// (duplo clique).
  const avisoServidor = document.getElementById('avisoServidor');
  if (avisoServidor && location.protocol === 'file:') {
    avisoServidor.textContent =
      'Atenção: abra esta tela por um servidor local (ex.: Live Server). Módulos ES são bloqueados em file://.';
    avisoServidor.style.color = '#ff6f61';
    avisoServidor.style.textAlign = 'center';
    avisoServidor.style.margin = '8px 0';
  }

  // ------------------------------------------------------------------
  // Vida e placar
  // ------------------------------------------------------------------
  const VIDA_INICIAL = 10;
  let vidaP1 = VIDA_INICIAL;
  let vidaP2 = VIDA_INICIAL;
  let placarP1 = 0;
  let placarP2 = 0;
  const vidaElemento1 = document.getElementById('hpPlayer1');
  const vidaElemento2 = document.getElementById('hpPlayer2');
  // A14: placar persistente, atualizado junto com placarP1/placarP2.
  const placarPersistente = document.getElementById('placarPersistente');

  function atualizarHPs() {
    vidaElemento1.textContent = String(vidaP1);
    vidaElemento2.textContent = String(vidaP2);
  }

  function atualizarPlacar() {
    if (placarPersistente) {
      placarPersistente.textContent = `Placar: ${placarP1} × ${placarP2}`;
    }
  }
  atualizarHPs();
  atualizarPlacar();

  // ------------------------------------------------------------------
  // Imagens (estados inicial / coberto)
  // ------------------------------------------------------------------
  const imagemDinamica1 = document.getElementById('imagemDinamica1');
  const imagemDinamica2 = document.getElementById('imagemDinamica2');
  // F11: texto do efeito selecionado logo abaixo da imagem da jogada.
  const efeitoSelecionado1 = document.getElementById('efeitoSelecionado1');
  const efeitoSelecionado2 = document.getElementById('efeitoSelecionado2');
  const IMAGEM_INICIAL1 = '../DUELO_JKP/IMAGENS_JKP/papelreal.png';
  const IMAGEM_INICIAL2 = '../DUELO_JKP/IMAGENS_JKP/tesourareal.png';

  const JOGADA_PARA_IMG = {
    Tesoura: '../DUELO_JKP/IMAGENS_JKP/tesourareal.png',
    Papel: '../DUELO_JKP/IMAGENS_JKP/papelreal.png',
    Pedra: '../DUELO_JKP/IMAGENS_JKP/pedrareal.png'
  };

  // Imagem neutra de jogada coberta (B1): não existe imagem de arquivo, então
  // usamos um estado visual via CSS + texto. Mantemos o src original e
  // sobrepondo a classe .jogadaCoberta no CSS.
  const IMG_COBERTA = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="#222222"/><text x="50%" y="55%" font-size="20" fill="#fff" text-anchor="middle" dominant-baseline="middle">?</text></svg>';

  function resetarImagens() {
    imagemDinamica1.src = IMAGEM_INICIAL1;
    imagemDinamica2.src = IMAGEM_INICIAL2;
    imagemDinamica1.classList.remove('jogadaCoberta');
    imagemDinamica2.classList.remove('jogadaCoberta');
  }
  resetarImagens();

  // ------------------------------------------------------------------
  // Slots de efeitos + feedback
  // ------------------------------------------------------------------
  const habilidadesJogador1 = document.getElementById('habilidadesJogador1');
  const habilidadesJogador2 = document.getElementById('habilidadesJogador2');
  const statusJogada1 = document.getElementById('statusJogada1');
  const statusJogada2 = document.getElementById('statusJogada2');

  const areaBotoes = document.getElementById('botaoVoltar');
  const faixaSelecao = document.getElementById('faixaSelecao');

  const ESTADO_VAZIO_EFEITOS = 'Nenhum efeito sorteado ainda — inicie a rodada com T.';
  const SEM_EFEITO_SELECIONADO = 'nenhum efeito selecionado';

  const feedbackRodada = document.createElement('p');
  feedbackRodada.id = 'feedbackRodada';
  feedbackRodada.setAttribute('role', 'status');
  feedbackRodada.setAttribute('aria-live', 'polite');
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

  function limparEfeitosExibidos() {
    // A3: estado vazio claro (sem placeholder enganoso "buff e maldições").
    habilidadesJogador1.textContent = ESTADO_VAZIO_EFEITOS;
    habilidadesJogador2.textContent = ESTADO_VAZIO_EFEITOS;
  }

  // F8 (B1): exibe os efeitos selecionados por cada jogador, visíveis a todos.
  // Aceita tanto o formato B1 ({p1: {bencao|maldicao: efeito}, p2: {...}})
  // quanto o formato legado F4 ({p1: {bencao, maldicao}, p2: {...}}).
  function exibirEfeitosSorteados(efeitos) {
    if (!efeitos) {
      limparEfeitosExibidos();
      return;
    }
    habilidadesJogador1.textContent = descreverEfeitoSelecionado(efeitos.p1);
    habilidadesJogador2.textContent = descreverEfeitoSelecionado(efeitos.p2);
    exibirEfeitoAbaixoDaImagem(efeitos);
  }

  // F11: texto único do efeito selecionado por um jogador (sem ícones).
  function descreverEfeitoSelecionado(campo) {
    const lista = [];
    for (const tipo of ['bencao', 'maldicao']) {
      const efeito = campo && campo[tipo];
      if (efeito && efeito.nome) {
        lista.push(`${efeito.nome} (${tipo})`);
      }
    }
    return lista.length ? lista.join(' + ') : SEM_EFEITO_SELECIONADO;
  }

  // F11: ao resolver a rodada, mostra apenas o nome do efeito (sem repetir
  // o sufixo (bencao)/(maldicao) nem duplicar a string do slot #habilidadesJogador)
  // em texto logo abaixo da imagem da jogada, mantendo a imagem visível.
  function nomeEfeitoSelecionado(campo) {
    const lista = [];
    for (const tipo of ['bencao', 'maldicao']) {
      const efeito = campo && campo[tipo];
      if (efeito && efeito.nome) {
        lista.push(efeito.nome);
      }
    }
    return lista.length ? lista.join(' + ') : SEM_EFEITO_SELECIONADO;
  }

  function exibirEfeitoAbaixoDaImagem(efeitos) {
    const pares = [
      [efeitoSelecionado1, efeitos && efeitos.p1],
      [efeitoSelecionado2, efeitos && efeitos.p2]
    ];
    for (const [alvo, campo] of pares) {
      if (!alvo) continue;
      alvo.textContent = nomeEfeitoSelecionado(campo);
      alvo.hidden = false;
      alvo.classList.add('visivel');
    }
  }

  function limparEfeitoAbaixoDaImagem() {
    const pares = [efeitoSelecionado1, efeitoSelecionado2];
    for (const alvo of pares) {
      if (alvo) {
        alvo.textContent = '';
        alvo.hidden = true;
        alvo.classList.remove('visivel');
      }
    }
  }

  // Quais dos efeitos sorteados AGIRam neste resultado (regras da ajuda).
  function descreverEfeitosQueAgiram(resultado, efeitosRodada) {
    const ativos = efeitosAtivos(resultado, efeitosRodada);
    if (ativos.p1.length === 0 && ativos.p2.length === 0) {
      return 'Nenhum efeito agiu nesta rodada.';
    }
    const parte = (rotulo, lista) =>
      `${rotulo}: ${lista.length ? lista.map((efeito) => efeito.nome).join(', ') : 'nenhum'}`;
    return (
      `Efeitos que agiram — ${parte('Jogador 1', ativos.p1)} | ` +
      `${parte('Jogador 2', ativos.p2)}.`
    );
  }

  // ------------------------------------------------------------------
  // Container de seleção de efeitos (criado em runtime, não mexe em HTML)
  // ------------------------------------------------------------------
  const containerSelecao = document.createElement('section');
  containerSelecao.id = 'selecaoEfeitos';
  containerSelecao.style.display = 'none';
  containerSelecao.setAttribute('aria-label', 'Seleção de efeitos da rodada');
  if (faixaSelecao) {
    faixaSelecao.appendChild(containerSelecao);
  } else {
    areaBotoes.insertBefore(containerSelecao, feedbackRodada);
  }

  const tituloSelecao = document.createElement('p');
  tituloSelecao.id = 'tituloSelecao';
  containerSelecao.appendChild(tituloSelecao);

  const efeitosLista = document.createElement('div');
  efeitosLista.id = 'efeitosLista';
  containerSelecao.appendChild(efeitosLista);

  // ------------------------------------------------------------------
  // Máquina de estados da rodada (B1) — extraída para ciclo-rodada.mjs (F9).
  // O comportamento aprovado na F8 é preservado: hooks apenas sincronizam o DOM.
  // ------------------------------------------------------------------
  const ESTADO_AGUARDANDO_INICIO = ESTADOS.AGUARDANDO_INICIO;
  const ESTADO_CONTAGEM_3S = ESTADOS.CONTAGEM_3S;
  const ESTADO_JOGADA = ESTADOS.JOGADA;
  const ESTADO_SELECAO_EFEITOS = ESTADOS.SELECAO_EFEITOS;
  const ESTADO_RESOLUCAO = ESTADOS.RESOLUCAO;
  const ESTADO_FIM = ESTADOS.FIM;

  // Teclas pressionadas (A5: case-insensitive via toLowerCase).
  let teclasPressionadas = {};

  const durat = 3;
  const telaContagem = document.getElementById('contagem');

  // Elementos de estado
  const msgEstado = document.getElementById('msgEstado');
  const indicadorVez = document.getElementById('indicadorVez'); // A4
  const botaoIniciar = document.getElementById('iniciarRodada');

  function exibirEstado(texto) {
    if (msgEstado) msgEstado.innerHTML = texto;
  }

  // A4: indicador visual de vez / quem já jogou durante a rodada.
  function exibirIndicadorVez(texto) {
    if (indicadorVez) indicadorVez.textContent = texto;
  }

  function formatarContagem(valor) {
    const formatar = (v) => String(v).padStart(2, '0');
    return formatar(Math.floor(valor / 60)) + ':' + formatar(valor % 60);
  }

  const ciclo = criarCicloRodada({
    hooks: {
      onIniciarContagem(segundos) {
        limparEfeitosExibidos();
        limparEfeitoAbaixoDaImagem();
        resetarImagens();
        if (statusJogada1) statusJogada1.textContent = 'aguardando próxima rodada';
        if (statusJogada2) statusJogada2.textContent = 'aguardando próxima rodada';
        exibirEstado('Contagem iniciando... preparem-se!');
        exibirIndicadorVez(`Contagem ${segundos}s — aguardando jogadas de ${nomeExibido1} e ${nomeExibido2}`);
        if (botaoIniciar) botaoIniciar.disabled = true;
        if (telaContagem) telaContagem.textContent = formatarContagem(segundos);
      },
      onTick(restante) {
        if (telaContagem) telaContagem.textContent = formatarContagem(restante);
      },
      onFimContagemAguardandoJogadas() {
        exibirEstado('Contagem acabou! Registrem suas jogadas (cobertas).');
        exibirIndicadorVez(
          `Contagem encerrada — ${ciclo.jogadaP1 ? nomeExibido1 + ' já jogou ✓' : nomeExibido1 + ' ainda não jogou'} | ` +
          `${ciclo.jogadaP2 ? nomeExibido2 + ' já jogou ✓' : nomeExibido2 + ' ainda não jogou'}`
        );
      },
      onJogadaCoberta(jogador) {
        exibirIndicadorVez(
          `${jogador === 'p1' ? nomeExibido1 : nomeExibido2} já jogou ✓ | ` +
          `${jogador === 'p1'
            ? (ciclo.jogadaP2 ? nomeExibido2 + ' já jogou ✓' : nomeExibido2 + ' ainda não jogou')
            : (ciclo.jogadaP1 ? nomeExibido1 + ' já jogou ✓' : nomeExibido1 + ' ainda não jogou')}`
        );
      },
      onSelecaoEfeitos(tres, vez) {
        renderizarSelecaoEfeitos(tres);
        exibirEstado(`Vez do ${nomeExibido(vez)}: selecione um efeito (clique 1× ler / 2× selecionar).`);
      },
      onAvancarVez(vez) {
        exibirEstado(`Vez do ${nomeExibido(vez)}: selecione um efeito (clique 1× ler / 2× selecionar).`);
      },
      onRevelacaoConjunta() {
        // Revelação simultânea: só aqui as jogadas cobertas são exibidas.
        containerSelecao.style.display = 'none';
        resolverRodada();
      },
      onAguardandoProximaRodada() {
        exibirEstado('Pressione <kbd>T</kbd> ou clique em <strong>Iniciar rodada</strong> para a próxima rodada.');
        exibirIndicadorVez('Aguardando início da próxima rodada');
        if (botaoIniciar) botaoIniciar.disabled = false;
        if (telaContagem) telaContagem.textContent = '';
      },
      onFimPartida() {
        exibirIndicadorVez('Partida encerrada — clique em Jogar novamente');
      }
    }
  });

  function iniciarRodada() {
    return ciclo.iniciarRodada();
  }

  if (botaoIniciar) {
    botaoIniciar.addEventListener('click', iniciarRodada);
  }

  // ------------------------------------------------------------------
  // Jogada coberta (B1): registra a jogada mas exibe estado neutro.
  // ------------------------------------------------------------------
  function registrarJogada(jogador, jogada) {
    const registrada = ciclo.registrarJogada(jogador, jogada);
    if (!registrada) return false;
    // B1: jogada coberta — o valor NÃO é exibido antes da resolução conjunta.
    if (jogador === 'p1') {
      if (statusJogada1) {
        statusJogada1.textContent = 'jogada registrada ✓';
        statusJogada1.style.color = '#7dff9c';
      }
      imagemDinamica1.classList.add('jogadaCoberta');
      imagemDinamica1.src = IMG_COBERTA;
    } else {
      if (statusJogada2) {
        statusJogada2.textContent = 'jogada registrada ✓';
        statusJogada2.style.color = '#7dff9c';
      }
      imagemDinamica2.classList.add('jogadaCoberta');
      imagemDinamica2.src = IMG_COBERTA;
    }
    return true;
  }

  // ------------------------------------------------------------------
  // Seleção de efeitos: 3 cartões sorteados (ciclo-rodada.mjs),
  // 1 clique lê / 2 cliques seleciona, sem dblclick.
  // ------------------------------------------------------------------
  function montarCartaoEfeito(efeito) {
    const cartao = document.createElement('div');
    cartao.className = 'cartaoEfeito';
    cartao.setAttribute('tabindex', '0');
    cartao.setAttribute('role', 'button');
    cartao.setAttribute(
      'aria-label',
      `${efeito.nome} — clique ou pressione Enter para ler e novamente para selecionar`
    );
    const nome = document.createElement('div');
    nome.textContent = efeito.nome;
    cartao.appendChild(nome);

    const descricao = document.createElement('div');
    descricao.id = `desc-${efeito.id}`;
    descricao.textContent = '(clique 1 vez para ler)';
    cartao.appendChild(descricao);

    // Indicadores independentes por jogador: se P1 e P2 selecionarem o mesmo
    // cartão, ambas as atribuições permanecem visíveis (não sobrescritas).
    const indicadores = {
      p1: document.createElement('div'),
      p2: document.createElement('div')
    };
    for (const chave of ['p1', 'p2']) {
      const el = indicadores[chave];
      el.id = `indicador-${chave}-${efeito.id}`;
      el.textContent = '';
      cartao.appendChild(el);
    }
    const atualizarBorda = () => {
      const selecionados = ['p1', 'p2'].filter(
        (c) => ciclo.efeitoSelecionadoPorJogador[c] === efeito
      );
      cartao.style.borderColor = selecionados.length
        ? '#00ff4c'
        : (ciclo.efeitoLidoPorJogador.p1.has(efeito.id) || ciclo.efeitoLidoPorJogador.p2.has(efeito.id))
          ? '#ffd700'
          : '#444';
    };

    // Sem dblclick: dois eventos `click` sequenciais — 1º LER, 2º SELECIONAR.
    // Extraído para compartilhar a mesma lógica entre clique e teclado (Enter/Espaço).
    function ativarCartao() {
      const resultado = ciclo.cliqueCartao(efeito.id);
      if (resultado.acao === 'LER') {
        descricao.textContent = efeito.descricao;
        descricao.style.color = '#ffd700';
        atualizarBorda();
        exibirEstado(
          `${nomeExibido(resultado.jogador)} leu "${efeito.nome}". Clique novamente para selecionar.`
        );
      } else if (resultado.acao === 'SELECIONAR') {
        // Indicadores independentes: P1 e P2 podem escolher o mesmo cartão.
        indicadores[resultado.jogador].textContent = `${nomeExibido(resultado.jogador)} selecionou`;
        atualizarBorda();
        exibirEstado(`${nomeExibido(resultado.jogador)} selecionou "${efeito.nome}".`);
      } else if (resultado.acao === 'JA_SELECIONADO') {
        const escolhido = ciclo.efeitoSelecionadoPorJogador[resultado.jogador];
        exibirEstado(`${nomeExibido(resultado.jogador)} já selecionou "${escolhido.nome}".`);
      }
    }

    cartao.addEventListener('click', ativarCartao);
    cartao.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ativarCartao();
      }
    });

    return cartao;
  }

  function nomeExibido(chave) {
    return chave === 'p1' ? nomeExibido1 : nomeExibido2;
  }

  function renderizarSelecaoEfeitos(tres) {
    efeitosLista.innerHTML = '';
    tituloSelecao.textContent = 'Selecione um efeito (clique 1× para ler, 2× para selecionar)';
    for (const efeito of tres) {
      efeitosLista.appendChild(montarCartaoEfeito(efeito));
    }
    containerSelecao.style.display = '';
  }

  function montarEfeitos() {
    const efeitos = { p1: {}, p2: {} };
    for (const chave of ['p1', 'p2']) {
      const efeito = ciclo.efeitoSelecionadoPorJogador[chave];
      if (efeito) efeitos[chave][efeito.tipo] = efeito;
    }
    return efeitos;
  }

  // ------------------------------------------------------------------
  // Resolução da rodada: revela jogadas, aplica dano, feedback.
  // ------------------------------------------------------------------
  function resolverRodada() {
    const jogadaP1 = ciclo.jogadaP1;
    const jogadaP2 = ciclo.jogadaP2;
    // Revela as imagens (revelação simultânea B1).
    imagemDinamica1.src = JOGADA_PARA_IMG[jogadaP1];
    imagemDinamica2.src = JOGADA_PARA_IMG[jogadaP2];
    imagemDinamica1.classList.remove('jogadaCoberta');
    imagemDinamica2.classList.remove('jogadaCoberta');
    if (statusJogada1) statusJogada1.textContent = jogadaP1;
    if (statusJogada2) statusJogada2.textContent = jogadaP2;

    // Modelo B1: usa os efeitos selecionados por cada jogador entre os 3 cartões.
    const efeitosParaCalculo = montarEfeitos();

    // Exibe os efeitos selecionados visíveis a todos (A3/A12): substitui, nunca acumula.
    exibirEfeitosSorteados(efeitosParaCalculo);
    ciclo.exibirEfeitosVisiveis(
      `${habilidadesJogador1.textContent} | ${habilidadesJogador2.textContent}`
    );

    const resultado = determinarVencedor(jogadaP1, jogadaP2);
    const { danoP1, danoP2 } = calcularDano(resultado, efeitosParaCalculo);

    vidaP1 = aplicarDano(vidaP1, danoP1);
    vidaP2 = aplicarDano(vidaP2, danoP2);
    atualizarHPs();

    if (resultado === 'P1') {
      placarP1 += 1;
    } else if (resultado === 'P2') {
      placarP2 += 1;
    }
    atualizarPlacar(); // A14

    const efeitosTexto = descreverEfeitosQueAgiram(resultado, efeitosParaCalculo);

    if (resultado === 'EMPATE') {
      const danoEmpate =
        danoP1 === 0 && danoP2 === 0
          ? 'nenhum dano'
          : `dano: ${nomeExibido1} -${danoP1} PV, ${nomeExibido2} -${danoP2} PV`;
      exibirFeedback(
        `Empate (${jogadaP1} × ${jogadaP2}) — ${danoEmpate}. ` +
        `${efeitosTexto} Placar: ${placarP1} × ${placarP2}.`
      );
    } else if (resultado === 'P1') {
      const danoP1Extra = danoP1 > 0 ? ` ${nomeExibido1} perdeu ${danoP1} PV.` : '';
      exibirFeedback(
        `${nomeExibido1} venceu a rodada (${jogadaP1} derrota ${jogadaP2})! ` +
        `${nomeExibido2} perdeu ${danoP2} PV.${danoP1Extra} ` +
        `${efeitosTexto} Placar: ${placarP1} × ${placarP2}.`
      );
    } else {
      const danoP2Extra = danoP2 > 0 ? ` ${nomeExibido2} perdeu ${danoP2} PV.` : '';
      exibirFeedback(
        `${nomeExibido2} venceu a rodada (${jogadaP2} derrota ${jogadaP1})! ` +
        `${nomeExibido1} perdeu ${danoP1} PV.${danoP2Extra} ` +
        `${efeitosTexto} Placar: ${placarP1} × ${placarP2}.`
      );
    }

    // F11: mantém imagens e status da jogada revelados até a próxima
    // contagem (onIniciarContagem) ou reinício, para que a imagem exibida
    // corresponda à jogada real de cada jogador.
    ciclo.concluirResolucao({ encerrada: estaEncerrado(vidaP1) || estaEncerrado(vidaP2) });
    if (ciclo.estado === ESTADO_FIM) {
      encerrarPartida();
    }
  }

  // ------------------------------------------------------------------
  // Fim de partida / reinício
  // ------------------------------------------------------------------
  function encerrarPartida() {
    const vencedor = estaEncerrado(vidaP1) ? nomeExibido2 : nomeExibido1;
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
    teclasPressionadas = {};
    ciclo.reiniciarPartida();
    atualizarHPs();
    atualizarPlacar(); // A14
    resetarImagens();
    limparEfeitosExibidos();
    limparEfeitoAbaixoDaImagem();
    if (statusJogada1) statusJogada1.textContent = 'aguardando próxima rodada';
    if (statusJogada2) statusJogada2.textContent = 'aguardando próxima rodada';
    exibirFeedback('');
    botaoJogarNovamente.style.display = 'none';
    containerSelecao.style.display = 'none';
    if (botaoIniciar) botaoIniciar.disabled = false;
    exibirEstado('Pressione <kbd>T</kbd> ou clique em <strong>Iniciar rodada</strong> para começar.');
    exibirIndicadorVez('Aguardando início da rodada');
    if (telaContagem) telaContagem.textContent = '';
  }

  // ------------------------------------------------------------------
  // Teclado (F5.2/F9): ignora auto-repeat, preventDefault, case-insensitive (A5),
  // bloqueia scroll por setas/espaço/PageUp/PageDown durante a partida (A6),
  // sem quebrar navegação por Tab (Tab não está na lista bloqueada).
  // W/A/D = P1, I/J/L = P2, T = iniciar rodada.
  // ------------------------------------------------------------------
  const TECLAS_DO_JOGO = new Set(['w', 'a', 'd', 'i', 'j', 'l', 't']);

  document.addEventListener('keydown', function(e) {
    if (e.repeat) {
      return;
    }
    // A6: não bloquear quando o foco estiver em campo de texto/controle editável.
    const alvo = e.target;
    const editavel = alvo && (
      alvo.tagName === 'INPUT' ||
      alvo.tagName === 'TEXTAREA' ||
      alvo.tagName === 'SELECT' ||
      alvo.isContentEditable === true
    );

    const acao = ciclo.teclaParaJogada(e.key);
    const tecla = normalizarTecla(e.key);

    if (TECLAS_DO_JOGO.has(tecla) || (!editavel && acao.bloquearScroll)) {
      e.preventDefault();
    }

    // Fim de partida: teclado bloqueado até "Jogar novamente".
    if (ciclo.partidaEncerrada) {
      return;
    }

    teclasPressionadas[tecla] = true;

    // Iniciar rodada com T (mesma tecla para a próxima rodada; Shift+T funciona).
    if (acao.tipo === 'iniciar') {
      iniciarRodada();
      return;
    }

    // Durante a contagem ou jogada, registra jogadas cobertas.
    if (acao.tipo === 'jogada' && (ciclo.estado === ESTADO_CONTAGEM_3S || ciclo.estado === ESTADO_JOGADA)) {
      registrarJogada(acao.jogador, acao.jogada);
    }
  });

  document.addEventListener('keyup', function(e) {
    // F5.2: keyup funcional — libera a tecla para novas rodadas.
    teclasPressionadas[normalizarTecla(e.key)] = false;
  });

  // ------------------------------------------------------------------
  // A8 + A9: trava de clique duplo e confirmação antes de "voltar"
  // descartar uma partida em curso (vidas/placar só vivem em memória).
  // ------------------------------------------------------------------
  const botaoVoltar = document.getElementById('voltar');
  let navegando = false;
  if (botaoVoltar) {
    botaoVoltar.addEventListener('click', function() {
      if (navegando) return; // A8: trava contra cliques rápidos repetidos
      const partidaEmCurso =
        !ciclo.partidaEncerrada &&
        (vidaP1 !== VIDA_INICIAL || vidaP2 !== VIDA_INICIAL || placarP1 > 0 || placarP2 > 0);
      if (partidaEmCurso) {
        const confirmado = window.confirm(
          'Voltar ao menu vai descartar a partida em curso (vidas e placar). Deseja continuar?'
        );
        if (!confirmado) return;
      }
      navegando = true;
      botaoVoltar.disabled = true;
      window.location.replace('../index.html');
    });
  }

  // Exibe os efeitos iniciais nos slots (A3: estado vazio claro, sem placeholder enganoso).
  limparEfeitosExibidos();
  exibirIndicadorVez('Aguardando início da rodada');
  exibirEstado('Pressione <kbd>T</kbd> ou clique em <strong>Iniciar rodada</strong> para começar.');
});
