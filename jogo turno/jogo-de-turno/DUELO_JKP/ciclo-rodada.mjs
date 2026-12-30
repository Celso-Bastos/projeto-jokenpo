// Fase 9 (Parte 1) — Máquina de estados PURA do ciclo B1 da rodada.
// Sem dependência de DOM: testável com `node --test` de forma determinística.
// Importada por JKP.js; o comportamento aprovado na F8 permanece intacto.
import { EFEITOS } from './jogo-logica.mjs';

export const ESTADOS = Object.freeze({
  AGUARDANDO_INICIO: 'AGUARDANDO_INICIO',
  CONTAGEM_3S: 'CONTAGEM_3S',
  JOGADA: 'JOGADA',
  SELECAO_EFEITOS: 'SELECAO_EFEITOS',
  RESOLUCAO: 'RESOLUCAO',
  FIM: 'FIM'
});

export const DURACAO_CONTAGEM = 3;
export const TECLAS_DO_JOGO = Object.freeze(['w', 'a', 'd', 'i', 'j', 'l', 't']);
export const TECLA_INICIAR = 't';

export const MAPA_TECLAS_JOGADA = Object.freeze({
  w: { jogador: 'p1', jogada: 'Tesoura' },
  a: { jogador: 'p1', jogada: 'Papel' },
  d: { jogador: 'p1', jogada: 'Pedra' },
  i: { jogador: 'p2', jogada: 'Tesoura' },
  j: { jogador: 'p2', jogada: 'Papel' },
  l: { jogador: 'p2', jogada: 'Pedra' }
});

export const TECLAS_SCROLL_BLOQUEADAS = Object.freeze([
  'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
  ' ', 'spacebar', 'pageup', 'pagedown', 'home', 'end'
]);

/**
 * Normaliza teclas com Shift (A5 / F9-6): `e.key` maiúsculo vira minúsculo.
 */
export function normalizarTecla(key) {
  return typeof key === 'string' ? key.toLowerCase() : '';
}

export function bloquearScroll(teclaNormalizada) {
  return TECLAS_SCROLL_BLOQUEADAS.includes(teclaNormalizada);
}

/**
 * Sorteia 3 efeitos DISTINTOS entre os 6 efeitos do contrato EFEITOS.
 * `random` injetável garante determinismo nos testes; padrão Math.random em produção.
 */
export function sortearTresEfeitos(random = Math.random) {
  const copia = EFEITOS.slice();
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, 3);
}

/**
 * Timer de contagem com injeção de relógio (sem vazamento de intervalos).
 * - `iniciar(duracao, onTick, onFim)` não reinicia se já houver intervalo ativo
 *   (T durante a contagem não reinicia).
 * - `cancelar()` limpa o intervalo e impede `onFim` tardio.
 * - `intervalosAtivos()` permite afirmar zero intervalos órfãos após N rodadas.
 */
export function criarTimer(setIntervalFn = setInterval, clearIntervalFn = clearInterval) {
  let id = null;
  return {
    iniciar(duracao, onTick, onFim) {
      if (id !== null) return false;
      let restante = duracao;
      if (onTick) onTick(restante);
      id = setIntervalFn(() => {
        restante -= 1;
        if (restante <= 0) {
          restante = 0;
          if (onTick) onTick(restante);
          this.cancelar();
          if (onFim) onFim();
          return;
        }
        if (onTick) onTick(restante);
      }, 1000);
      return true;
    },
    cancelar() {
      if (id !== null) {
        clearIntervalFn(id);
        id = null;
        return true;
      }
      return false;
    },
    ativo() {
      return id !== null;
    },
    intervalosAtivos() {
      return id === null ? 0 : 1;
    }
  };
}

/**
 * Máquina de estados do ciclo B1.
 * Callbacks de efeito colateral (renderização) são opcionais e injetados em `hooks`.
 *
 * Transições:
 *   AGUARDANDO_INICIO --iniciarRodada()--> CONTAGEM_3S
 *   CONTAGEM_3S --fim do timer / ambas jogadas--> JOGADA ou SELECAO_EFEITOS
 *   JOGADA --ambas jogadas--> SELECAO_EFEITOS
 *   SELECAO_EFEITOS --1º clique lê / 2º clique seleciona P1→P2--> RESOLUCAO
 *   RESOLUCAO --encerrada?--> FIM : AGUARDANDO_INICIO
 */
export function criarCicloRodada(options = {}) {
  const {
    random = Math.random,
    setIntervalFn = setInterval,
    clearIntervalFn = clearInterval,
    hooks = {}
  } = options;

  const emitir = (nome, ...args) => {
    if (typeof hooks[nome] === 'function') hooks[nome](...args);
  };

  const timer = criarTimer(setIntervalFn, clearIntervalFn);

  let estado = ESTADOS.AGUARDANDO_INICIO;
  let partidaEncerrada = false;
  let jogadaP1 = null;
  let jogadaP2 = null;
  let revelado = false;
  let efeitosSorteados = [];
  const efeitoSelecionadoPorJogador = { p1: null, p2: null };
  const efeitoLidoPorJogador = { p1: new Set(), p2: new Set() };
  let jogadorDaVezSelecao = null;
  let efeitosVisiveis = '';

  function limparEfeitosVisiveis() {
    efeitosVisiveis = '';
  }

  function iniciarRodada() {
    if (estado !== ESTADOS.AGUARDANDO_INICIO || partidaEncerrada) return false;
    estado = ESTADOS.CONTAGEM_3S;
    jogadaP1 = null;
    jogadaP2 = null;
    revelado = false;
    limparEfeitosVisiveis();
    emitir('onIniciarContagem', DURACAO_CONTAGEM);
    timer.iniciar(DURACAO_CONTAGEM, (restante) => {
      emitir('onTick', restante);
    }, () => {
      // onFim tardio é ignorado se a rodada já avançou (ex.: ambos jogaram <3 s).
      if (estado !== ESTADOS.CONTAGEM_3S) return;
      if (jogadaP1 && jogadaP2) {
        irParaSelecaoEfeitos();
      } else {
        estado = ESTADOS.JOGADA;
        emitir('onFimContagemAguardandoJogadas');
      }
    });
    return true;
  }

  function registrarJogada(jogador, jogada) {
    if (estado !== ESTADOS.CONTAGEM_3S && estado !== ESTADOS.JOGADA) return false;
    if (jogador === 'p1') {
      if (jogadaP1 !== null) return false;
      jogadaP1 = jogada;
    } else if (jogador === 'p2') {
      if (jogadaP2 !== null) return false;
      jogadaP2 = jogada;
    } else {
      return false;
    }
    emitir('onJogadaCoberta', jogador, jogada);
    if (jogadaP1 && jogadaP2) {
      irParaSelecaoEfeitos();
    }
    return true;
  }

  function teclaParaJogada(key) {
    const tecla = normalizarTecla(key);
    if (tecla === TECLA_INICIAR) {
      return { tipo: 'iniciar' };
    }
    const mapa = MAPA_TECLAS_JOGADA[tecla];
    if (mapa) return { tipo: 'jogada', ...mapa };
    return { tipo: 'outra', tecla, bloquearScroll: bloquearScroll(tecla) };
  }

  function irParaSelecaoEfeitos() {
    // Cancela o intervalo: sem re-sorteio nem onFim tardio.
    timer.cancelar();
    estado = ESTADOS.SELECAO_EFEITOS;
    efeitosSorteados = sortearTresEfeitos(random);
    efeitoSelecionadoPorJogador.p1 = null;
    efeitoSelecionadoPorJogador.p2 = null;
    efeitoLidoPorJogador.p1 = new Set();
    efeitoLidoPorJogador.p2 = new Set();
    jogadorDaVezSelecao = 'p1';
    emitir('onSelecaoEfeitos', efeitosSorteados, jogadorDaVezSelecao);
    return true;
  }

  /**
   * 1º clique = LER (revela descrição, NÃO seleciona);
   * 2º clique = SELECIONAR (confirma, avança vez P1→P2).
   * Sem dblclick: dois eventos `click` sequenciais no mesmo cartão.
   */
  function cliqueCartao(efeitoId) {
    if (estado !== ESTADOS.SELECAO_EFEITOS || !jogadorDaVezSelecao) {
      return { acao: 'ignorado' };
    }
    const efeito = efeitosSorteados.find((item) => item.id === efeitoId);
    if (!efeito) return { acao: 'ignorado' };

    const chave = jogadorDaVezSelecao;
    const lidos = efeitoLidoPorJogador[chave];

    if (!lidos.has(efeito.id)) {
      lidos.add(efeito.id);
      emitir('onLerEfeito', chave, efeito);
      return { acao: 'LER', jogador: chave, efeito };
    }
    if (efeitoSelecionadoPorJogador[chave] !== null) {
      emitir('onJaSelecionado', chave, efeitoSelecionadoPorJogador[chave]);
      return { acao: 'JA_SELECIONADO', jogador: chave };
    }

    // Indicadores independentes: ambos podem selecionar o mesmo cartão.
    efeitoSelecionadoPorJogador[chave] = efeito;
    emitir('onSelecionarEfeito', chave, efeito);

    if (chave === 'p1') {
      jogadorDaVezSelecao = 'p2';
      emitir('onAvancarVez', 'p2');
      return { acao: 'SELECIONAR', jogador: 'p1', efeito, proximaVez: 'p2' };
    }
    avancarParaResolucao();
    return { acao: 'SELECIONAR', jogador: 'p2', efeito, proximaVez: null };
  }

  function avancarParaResolucao() {
    estado = ESTADOS.RESOLUCAO;
    revelado = true;
    emitir('onRevelacaoConjunta', {
      p1: jogadaP1,
      p2: jogadaP2,
      efeitos: efeitosParaCalculo()
    });
    return true;
  }

  function efeitosParaCalculo() {
    const efeitos = { p1: {}, p2: {} };
    for (const chave of ['p1', 'p2']) {
      const efeito = efeitoSelecionadoPorJogador[chave];
      if (efeito) efeitos[chave][efeito.tipo] = efeito;
    }
    return efeitos;
  }

  /** Efeitos visíveis a todos: substitui (nunca acumula) o conteúdo anterior. */
  function exibirEfeitosVisiveis(texto) {
    efeitosVisiveis = texto;
    emitir('onEfeitosVisiveis', efeitosVisiveis);
  }

  function concluirResolucao({ encerrada = false } = {}) {
    if (estado !== ESTADOS.RESOLUCAO) return false;
    if (encerrada) {
      partidaEncerrada = true;
      estado = ESTADOS.FIM;
      emitir('onFimPartida');
    } else {
      estado = ESTADOS.AGUARDANDO_INICIO;
      emitir('onAguardandoProximaRodada');
    }
    // Limpeza dos efeitos exibidos só no início da próxima rodada (iniciarRodada).
    // jogadas zeradas para não vazar para a próxima rodada.
    jogadaP1 = null;
    jogadaP2 = null;
    return true;
  }

  function reiniciarPartida() {
    timer.cancelar();
    estado = ESTADOS.AGUARDANDO_INICIO;
    partidaEncerrada = false;
    jogadaP1 = null;
    jogadaP2 = null;
    revelado = false;
    efeitosSorteados = [];
    efeitoSelecionadoPorJogador.p1 = null;
    efeitoSelecionadoPorJogador.p2 = null;
    efeitoLidoPorJogador.p1 = new Set();
    efeitoLidoPorJogador.p2 = new Set();
    jogadorDaVezSelecao = null;
    limparEfeitosVisiveis();
  }

  return {
    get estado() { return estado; },
    get partidaEncerrada() { return partidaEncerrada; },
    get jogadaP1() { return jogadaP1; },
    get jogadaP2() { return jogadaP2; },
    get revelado() { return revelado; },
    get efeitosSorteados() { return efeitosSorteados; },
    get jogadorDaVezSelecao() { return jogadorDaVezSelecao; },
    get efeitosVisiveis() { return efeitosVisiveis; },
    get efeitoSelecionadoPorJogador() { return efeitoSelecionadoPorJogador; },
    get efeitoLidoPorJogador() { return efeitoLidoPorJogador; },
    timerAtivo: () => timer.ativo(),
    intervalosAtivos: () => timer.intervalosAtivos(),
    cancelarTimer: () => timer.cancelar(),
    iniciarRodada,
    registrarJogada,
    teclaParaJogada,
    cliqueCartao,
    exibirEfeitosVisiveis,
    limparEfeitosVisiveis,
    concluirResolucao,
    reiniciarPartida
  };
}
