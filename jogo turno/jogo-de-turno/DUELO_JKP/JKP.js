// Fase 8 — Modelo B1: novo ciclo de rodada (somente Implementador 2 / FCC).
// Máquina de estados da rodada: AGUARDANDO_INICIO → CONTAGEM_3S → JOGADA →
// SELECAO_EFEITOS → RESOLUCAO → FIM.
// Importa a lógica pura (contrato preservado: jogo-logica.mjs e os 47 testes).
import {
  determinarVencedor,
  calcularDano,
  aplicarDano,
  estaEncerrado,
  efeitosAtivos,
  EFEITOS
} from './jogo-logica.mjs';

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

  function atualizarHPs() {
    vidaElemento1.textContent = String(vidaP1);
    vidaElemento2.textContent = String(vidaP2);
  }
  atualizarHPs();

  // ------------------------------------------------------------------
  // Imagens (estados inicial / coberto)
  // ------------------------------------------------------------------
  const imagemDinamica1 = document.getElementById('imagemDinamica1');
  const imagemDinamica2 = document.getElementById('imagemDinamica2');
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

  function limparEfeitosExibidos() {
    habilidadesJogador1.textContent = '';
    habilidadesJogador2.textContent = '';
  }

  // F8 (B1): exibe os efeitos selecionados por cada jogador, visíveis a todos.
  // Aceita tanto o formato B1 ({p1: {bencao|maldicao: efeito}, p2: {...}})
  // quanto o formato legado F4 ({p1: {bencao, maldicao}, p2: {...}}).
  function exibirEfeitosSorteados(efeitos) {
    if (!efeitos) {
      limparEfeitosExibidos();
      return;
    }
    const descrever = (campo) => {
      const lista = [];
      for (const tipo of ['bencao', 'maldicao']) {
        const efeito = campo && campo[tipo];
        if (efeito && efeito.nome) {
          lista.push(`${efeito.nome} (${tipo})`);
        }
      }
      return lista.length ? lista.join(' + ') : 'nenhum efeito selecionado';
    };
    habilidadesJogador1.textContent = descrever(efeitos.p1);
    habilidadesJogador2.textContent = descrever(efeitos.p2);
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
  containerSelecao.style.textAlign = 'center';
  containerSelecao.style.margin = '10px 0';
  containerSelecao.setAttribute('aria-label', 'Seleção de efeitos da rodada');
  areaBotoes.insertBefore(containerSelecao, feedbackRodada);

  const tituloSelecao = document.createElement('p');
  tituloSelecao.id = 'tituloSelecao';
  tituloSelecao.style.fontWeight = 'bold';
  tituloSelecao.style.marginBottom = '8px';
  containerSelecao.appendChild(tituloSelecao);

  const efeitosLista = document.createElement('div');
  efeitosLista.id = 'efeitosLista';
  efeitosLista.style.display = 'flex';
  efeitosLista.style.gap = '10px';
  efeitosLista.style.justifyContent = 'center';
  efeitosLista.style.flexWrap = 'wrap';
  containerSelecao.appendChild(efeitosLista);

  // ------------------------------------------------------------------
  // Máquina de estados da rodada (B1)
  // ------------------------------------------------------------------
  const ESTADO_AGUARDANDO_INICIO = 'AGUARDANDO_INICIO';
  const ESTADO_CONTAGEM_3S = 'CONTAGEM_3S';
  const ESTADO_JOGADA = 'JOGADA';
  const ESTADO_SELECAO_EFEITOS = 'SELECAO_EFEITOS';
  const ESTADO_RESOLUCAO = 'RESOLUCAO';
  const ESTADO_FIM = 'FIM';

  let estadoAtual = ESTADO_AGUARDANDO_INICIO;
  let partidaEncerrada = false;

  // Jogadas da rodada (cobertas até a revelação simultânea).
  let jogadaP1 = null;
  let jogadaP2 = null;

  // Seleção explícita de efeitos pelo jogador (B1: 3 cartões, 1 clique lê / 2 cliques seleciona).
  // Cada jogador pode selecionar 1 efeito dentre os 3 sorteados.
  // Na mesma tela, a "vez" alterna automaticamente entre P1 e P2 após cada seleção.
  const efeitoSelecionadoPorJogador = { p1: null, p2: null };
  const efeitoLidoPorJogador = { p1: new Set(), p2: new Set() }; // ids já lidos (clique 1)
  let jogadorDaVezSelecao = null; // 'p1' | 'p2'

  // Teclas pressionadas (A5: case-insensitive via toLowerCase).
  let teclasPressionadas = {};

  // Timer
  let idContagem = null;
  const durat = 3;
  const telaContagem = document.getElementById('contagem');

  // Elementos de estado
  const msgEstado = document.getElementById('msgEstado');
  const botaoIniciar = document.getElementById('iniciarRodada');

  function exibirEstado(texto) {
    if (msgEstado) msgEstado.innerHTML = texto;
  }

  // ------------------------------------------------------------------
  // Timer (F5.1 reutilizado) — aceita callback opcional ao fim.
  // ------------------------------------------------------------------
  function timerSet(duracao, display, onFim) {
    if (idContagem !== null) {
      return; // contagem em andamento: NÃO reiniciar a cada keydown
    }
    let restante = duracao;
    const formatar = (valor) => String(valor).padStart(2, '0');
    const pintar = () => {
      display.textContent = formatar(Math.floor(restante / 60)) + ':' + formatar(restante % 60);
    };
    pintar();
    idContagem = setInterval(() => {
      restante -= 1;
      if (restante <= 0) {
        restante = 0;
        pintar();
        clearInterval(idContagem);
        idContagem = null;
        if (onFim) onFim();
        return;
      }
      pintar();
    }, 1000);
  }

  // ------------------------------------------------------------------
  // Iniciar rodada — tecla T ou botão (mesma tecla para a próxima rodada).
  // ------------------------------------------------------------------
  function iniciarRodada() {
    if (estadoAtual !== ESTADO_AGUARDANDO_INICIO) {
      return;
    }
    if (partidaEncerrada) {
      return;
    }
    estadoAtual = ESTADO_CONTAGEM_3S;
    limparEfeitosExibidos();
    exibirEstado('Contagem iniciando... preparem-se!');
    botaoIniciar.disabled = true;
    telaContagem.textContent = '00:03';
    timerSet(durat, telaContagem, () => {
      // Guarda: se a rodada já avançou (ex.: ambos jogaram antes dos 3 s),
      // o callback remanescente não deve alterar o estado nem re-sortear efeitos.
      if (estadoAtual !== ESTADO_CONTAGEM_3S) {
        return;
      }
      // Fim da contagem: se ambos já jogaram, vai direto para seleção;
      // caso contrário entra em JOGADA esperando as jogadas restantes.
      if (jogadaP1 && jogadaP2) {
        irParaSelecaoEfeitos();
      } else {
        estadoAtual = ESTADO_JOGADA;
        exibirEstado('Contagem acabou! Registrem suas jogadas (cobertas).');
      }
    });
  }

  if (botaoIniciar) {
    botaoIniciar.addEventListener('click', iniciarRodada);
  }

  // ------------------------------------------------------------------
  // Jogada coberta (B1): registra a jogada mas exibe estado neutro.
  // ------------------------------------------------------------------
  function registrarJogada(jogador, jogada) {
    if (jogador === 'p1') {
      jogadaP1 = jogada;
      if (statusJogada1) {
        statusJogada1.textContent = 'jogada registrada ✓';
        statusJogada1.style.color = '#00ff4c';
      }
      imagemDinamica1.classList.add('jogadaCoberta');
      imagemDinamica1.src = IMG_COBERTA;
    } else {
      jogadaP2 = jogada;
      if (statusJogada2) {
        statusJogada2.textContent = 'jogada registrada ✓';
        statusJogada2.style.color = '#00ff4c';
      }
      imagemDinamica2.classList.add('jogadaCoberta');
      imagemDinamica2.src = IMG_COBERTA;
    }
  }

  // ------------------------------------------------------------------
  // Seleção de efeitos: 3 cartões sorteados, 1 clique lê / 2 cliques seleciona.
  // ------------------------------------------------------------------
  function sortearTresEfeitos() {
    // Embaralha cópia dos 6 efeitos e pega os 3 primeiros.
    const copia = EFEITOS.slice();
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia.slice(0, 3);
  }

  function montarCartaoEfeito(efeito) {
    const cartao = document.createElement('div');
    cartao.className = 'cartaoEfeito';
    cartao.style.border = '2px solid #444';
    cartao.style.borderRadius = '8px';
    cartao.style.padding = '8px';
    cartao.style.width = '150px';
    cartao.style.background = '#111';
    cartao.style.color = '#fff';
    cartao.style.cursor = 'pointer';
    cartao.style.userSelect = 'none';

    const nome = document.createElement('div');
    nome.textContent = efeito.nome;
    nome.style.fontWeight = 'bold';
    nome.style.marginBottom = '4px';
    cartao.appendChild(nome);

    const descricao = document.createElement('div');
    descricao.id = `desc-${efeito.id}`;
    descricao.textContent = '(clique 1 vez para ler)';
    descricao.style.fontSize = '12px';
    descricao.style.color = '#aaa';
    descricao.style.marginBottom = '6px';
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
      el.style.fontSize = '11px';
      el.style.color = '#00ff4c';
      cartao.appendChild(el);
    }
    const atualizarBorda = () => {
      const selecionados = ['p1', 'p2'].filter((c) => efeitoSelecionadoPorJogador[c] === efeito);
      cartao.style.borderColor = selecionados.length
        ? '#00ff4c'
        : (efeitoLidoPorJogador.p1.has(efeito.id) || efeitoLidoPorJogador.p2.has(efeito.id))
          ? '#ffd700'
          : '#444';
    };

    cartao.addEventListener('click', () => {
      if (estadoAtual !== ESTADO_SELECAO_EFEITOS) {
        return;
      }
      // Na mesma tela a "vez" alterna entre P1 e P2; só o jogador da vez interage.
      const jogadorAtual = jogadorDaVezSelecao;
      if (!jogadorAtual) {
        return;
      }

      const chave = jogadorAtual;
      const lidos = efeitoLidoPorJogador[chave];

      if (!lidos.has(efeito.id)) {
        // 1º clique: LER — revela a descrição.
        lidos.add(efeito.id);
        descricao.textContent = efeito.descricao;
        descricao.style.color = '#ffd700';
        atualizarBorda();
        exibirEstado(`${nomeExibido(chave)} leu "${efeito.nome}". Clique novamente para selecionar.`);
      } else if (efeitoSelecionadoPorJogador[chave] === null) {
        // 2º clique: SELECIONAR — confirma a escolha.
        efeitoSelecionadoPorJogador[chave] = efeito;
        indicadores[chave].textContent = `${nomeExibido(chave)} selecionou`;
        atualizarBorda();
        exibirEstado(`${nomeExibido(chave)} selecionou "${efeito.nome}".`);
        avancarVezSelecao();
      } else {
        // Já selecionou este efeito; não faz nada.
        exibirEstado(`${nomeExibido(chave)} já selecionou "${efeito.nome}".`);
      }
    });

    return cartao;
  }

  function nomeExibido(chave) {
    return chave === 'p1' ? nomeExibido1 : nomeExibido2;
  }

  // Avança a vez de seleção de P1 para P2 (ou resolve quando ambos selecionaram).
  function avancarVezSelecao() {
    if (estadoAtual !== ESTADO_SELECAO_EFEITOS) {
      return;
    }
    if (jogadorDaVezSelecao === 'p1') {
      jogadorDaVezSelecao = 'p2';
      exibirEstado(`Vez do ${nomeExibido('p2')}: selecione um efeito (clique 1× ler / 2× selecionar).`);
    } else {
      // P2 acabou de selecionar: ambos escolheram, vai para a resolução.
      irParaResolucao();
    }
  }

  function renderizarSelecaoEfeitos() {
    efeitosLista.innerHTML = '';
    const tres = sortearTresEfeitos();
    tituloSelecao.textContent = 'Selecione um efeito (clique 1× para ler, 2× para selecionar)';
    for (const efeito of tres) {
      efeitosLista.appendChild(montarCartaoEfeito(efeito));
    }
    // Reinicia seleções dos jogadores para esta rodada. P1 começa.
    efeitoSelecionadoPorJogador.p1 = null;
    efeitoSelecionadoPorJogador.p2 = null;
    efeitoLidoPorJogador.p1 = new Set();
    efeitoLidoPorJogador.p2 = new Set();
    jogadorDaVezSelecao = 'p1';
    containerSelecao.style.display = '';
  }

  function efeitosSelecionadosParaCalculo() {
    // Monta o objeto {p1: {bencao|maldicao: efeito}, p2: {...}} apenas com o que
    // cada jogador selecionou (campo conforme o tipo do efeito).
    const efeitos = { p1: {}, p2: {} };
    for (const chave of ['p1', 'p2']) {
      const efeito = efeitoSelecionadoPorJogador[chave];
      if (efeito) {
        efeitos[chave][efeito.tipo] = efeito;
      }
    }
    return efeitos;
  }

  function irParaSelecaoEfeitos() {
    // Cancela a contagem se ainda estiver ativa (ambos jogaram antes dos 3 s),
    // evitando que o onFim dispare durante a seleção ou após a resolução.
    if (idContagem !== null) {
      clearInterval(idContagem);
      idContagem = null;
    }
    estadoAtual = ESTADO_SELECAO_EFEITOS;
    renderizarSelecaoEfeitos();
    exibirEstado(`Vez do ${nomeExibido('p1')}: selecione um efeito (clique 1× ler / 2× selecionar).`);
  }

  function irParaResolucao() {
    estadoAtual = ESTADO_RESOLUCAO;
    containerSelecao.style.display = 'none';
    resolverRodada();
  }

  // ------------------------------------------------------------------
  // Resolução da rodada: revela jogadas, aplica dano, feedback.
  // ------------------------------------------------------------------
  function resolverRodada() {
    // Revela as imagens (revelação simultânea B1).
    imagemDinamica1.src = JOGADA_PARA_IMG[jogadaP1];
    imagemDinamica2.src = JOGADA_PARA_IMG[jogadaP2];
    imagemDinamica1.classList.remove('jogadaCoberta');
    imagemDinamica2.classList.remove('jogadaCoberta');
    if (statusJogada1) statusJogada1.textContent = jogadaP1;
    if (statusJogada2) statusJogada2.textContent = jogadaP2;

    // Modelo B1: usa os efeitos selecionados por cada jogador entre os 3 cartões.
    const efeitosParaCalculo = efeitosSelecionadosParaCalculo();

    // Exibe os efeitos sorteados/selecionados visíveis a todos (A3/A12).
    exibirEfeitosSorteados(efeitosParaCalculo);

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

    // Zera jogadas e prepara para a próxima rodada (mesma tecla T inicia).
    jogadaP1 = null;
    jogadaP2 = null;
    resetarImagens();
    if (statusJogada1) statusJogada1.textContent = 'aguardando próxima rodada';
    if (statusJogada2) statusJogada2.textContent = 'aguardando próxima rodada';

    if (estaEncerrado(vidaP1) || estaEncerrado(vidaP2)) {
      encerrarPartida();
      return;
    }

    estadoAtual = ESTADO_AGUARDANDO_INICIO;
    botaoIniciar.disabled = false;
    exibirEstado('Pressione <kbd>T</kbd> ou clique em <strong>Iniciar rodada</strong> para a próxima rodada.');
    telaContagem.textContent = '';
  }

  // ------------------------------------------------------------------
  // Fim de partida / reinício
  // ------------------------------------------------------------------
  function encerrarPartida() {
    partidaEncerrada = true;
    const vencedor = estaEncerrado(vidaP1) ? nomeExibido2 : nomeExibido1;
    exibirFeedback(
      `FIM DE PARTIDA: ${vencedor} venceu! ` +
      `Placar final: ${placarP1} × ${placarP2}.`
    );
    botaoJogarNovamente.style.display = 'inline-block';
    estadoAtual = ESTADO_FIM;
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
    efeitoSelecionadoPorJogador.p1 = null;
    efeitoSelecionadoPorJogador.p2 = null;
    atualizarHPs();
    resetarImagens();
    limparEfeitosExibidos();
    exibirFeedback('');
    botaoJogarNovamente.style.display = 'none';
    containerSelecao.style.display = 'none';
    estadoAtual = ESTADO_AGUARDANDO_INICIO;
    botaoIniciar.disabled = false;
    exibirEstado('Pressione <kbd>T</kbd> ou clique em <strong>Iniciar rodada</strong> para começar.');
    telaContagem.textContent = '';
  }

  // ------------------------------------------------------------------
  // Verifica se ambos jogaram (resolução antecipada se timer já acabou).
  // ------------------------------------------------------------------
  function verificarJogadas() {
    if (estadoAtual !== ESTADO_JOGADA && estadoAtual !== ESTADO_CONTAGEM_3S) {
      return;
    }
    if (jogadaP1 && jogadaP2) {
      irParaSelecaoEfeitos();
    }
  }

  // ------------------------------------------------------------------
  // Teclado (F5.2): ignora auto-repeat, preventDefault, case-insensitive (A5).
  // W/A/D = P1, I/J/L = P2, T = iniciar rodada.
  // ------------------------------------------------------------------
  const TECLAS_DO_JOGO = new Set(['w', 'a', 'd', 'i', 'j', 'l', 't']);

  document.addEventListener('keydown', function(e) {
    if (e.repeat) {
      return;
    }
    const tecla = e.key.toLowerCase();

    if (TECLAS_DO_JOGO.has(tecla)) {
      e.preventDefault();
    }

    // Fim de partida: teclado bloqueado até "Jogar novamente".
    if (partidaEncerrada) {
      return;
    }

    teclasPressionadas[tecla] = true;

    // Iniciar rodada com T (mesma tecla para a próxima rodada).
    if (tecla === 't') {
      iniciarRodada();
      return;
    }

    // Durante a contagem ou jogada, registra jogadas cobertas.
    if (estadoAtual === ESTADO_CONTAGEM_3S || estadoAtual === ESTADO_JOGADA) {
      if (tecla === 'w') { registrarJogada('p1', 'Tesoura'); verificarJogadas(); }
      else if (tecla === 'a') { registrarJogada('p1', 'Papel'); verificarJogadas(); }
      else if (tecla === 'd') { registrarJogada('p1', 'Pedra'); verificarJogadas(); }
      else if (tecla === 'i') { registrarJogada('p2', 'Tesoura'); verificarJogadas(); }
      else if (tecla === 'j') { registrarJogada('p2', 'Papel'); verificarJogadas(); }
      else if (tecla === 'l') { registrarJogada('p2', 'Pedra'); verificarJogadas(); }
    }
  });

  document.addEventListener('keyup', function(e) {
    // F5.2: keyup funcional — libera a tecla para novas rodadas.
    teclasPressionadas[e.key.toLowerCase()] = false;
  });

  // Exibe os efeitos iniciais nos slots (estado vazio, aguardando primeira rodada).
  exibirEstado('Pressione <kbd>T</kbd> ou clique em <strong>Iniciar rodada</strong> para começar.');
});
