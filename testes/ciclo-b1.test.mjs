// Fase 9 (Parte 1) — Testes automatizados e determinísticos do ciclo B1.
// Abordagem escolhida (preferida): extração da máquina de estados PURA para
// `jogo turno/jogo-de-turno/DUELO_JKP/ciclo-rodada.mjs`, importada por JKP.js
// sem alterar o comportamento aprovado na F8. Sem DOM stub, sem dependências
// externas: relógio falso injetado em `criarTimer`/`criarCicloRodada`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EFEITOS } from '../jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs';
import {
  ESTADOS,
  DURACAO_CONTAGEM,
  criarTimer,
  criarCicloRodada,
  sortearTresEfeitos,
  normalizarTecla,
  bloquearScroll
} from '../jogo turno/jogo-de-turno/DUELO_JKP/ciclo-rodada.mjs';

/** Relógio falso determinístico: controla setInterval/clearInterval sem esperas. */
function criarRelogioFalso() {
  let proximoId = 1;
  const intervals = new Map();
  return {
    setInterval(fn, ms) {
      const id = proximoId++;
      intervals.set(id, { fn, ms });
      return id;
    },
    clearInterval(id) {
      return intervals.delete(id);
    },
    avancar1s() {
      // Executa uma única volta de cada intervalo ativo (cópia para evitar mutação).
      for (const [id, item] of Array.from(intervals.entries())) {
        if (intervals.has(id)) item.fn();
      }
    },
    avancarSegundos(n) {
      for (let i = 0; i < n; i++) this.avancar1s();
    },
    ativos() {
      return intervals.size;
    },
    ids() {
      return Array.from(intervals.keys());
    }
  };
}

/** random determinístico: sequência fixa de valores em [0,1). */
function randomFixo(valores) {
  let i = 0;
  return () => valores[i++ % valores.length];
}

function montarCiclo(opcoes = {}) {
  const relogio = criarRelogioFalso();
  const eventos = [];
  const ciclo = criarCicloRodada({
    random: opcoes.random || randomFixo([0.1, 0.2, 0.3, 0.4, 0.5]),
    setIntervalFn: relogio.setInterval.bind(relogio),
    clearIntervalFn: relogio.clearInterval.bind(relogio),
    hooks: {
      onIniciarContagem: (s) => eventos.push(['iniciarContagem', s]),
      onTick: (r) => eventos.push(['tick', r]),
      onFimContagemAguardandoJogadas: () => eventos.push(['fimContagemAguardandoJogadas']),
      onJogadaCoberta: (j, v) => eventos.push(['jogadaCoberta', j, v]),
      onSelecaoEfeitos: (tres, vez) => eventos.push(['selecaoEfeitos', tres, vez]),
      onLerEfeito: (j, e) => eventos.push(['ler', j, e.id]),
      onSelecionarEfeito: (j, e) => eventos.push(['selecionar', j, e.id]),
      onAvancarVez: (vez) => eventos.push(['avancarVez', vez]),
      onRevelacaoConjunta: (dados) => eventos.push(['revelacaoConjunta', dados]),
      onAguardandoProximaRodada: () => eventos.push(['aguardandoProximaRodada']),
      onFimPartida: () => eventos.push(['fimPartida']),
      onEfeitosVisiveis: (t) => eventos.push(['efeitosVisiveis', t])
    }
  });
  return { ciclo, relogio, eventos };
}

function jogarEResolver({ ciclo, relogio }, opcoes = {}) {
  const { j1 = 'Pedra', j2 = 'Papel', efeito1, efeito2, jaIniciado = false } = opcoes;
  if (!jaIniciado) assert.equal(ciclo.iniciarRodada(), true);
  assert.equal(ciclo.registrarJogada('p1', j1), true);
  const reveladosAntes = ciclo.revelado;
  assert.equal(ciclo.registrarJogada('p2', j2), true);
  assert.equal(ciclo.revelado, reveladosAntes); // revelação só após seleção
  assert.equal(ciclo.estado, ESTADOS.SELECAO_EFEITOS);

  const [e1, e2] = ciclo.efeitosSorteados;
  const id1 = efeito1 ? efeito1.id : e1.id;
  let id2 = efeito2 ? efeito2.id : (e2 ? e2.id : e1.id);
  // Se P1 e P2 forem escolher o mesmo cartão, precisa existir.
  if (!ciclo.efeitosSorteados.some((e) => e.id === id2)) id2 = e1.id;

  ciclo.cliqueCartao(id1); // 1º clique: LER
  ciclo.cliqueCartao(id1); // 2º clique: SELECIONAR (P1 → P2)
  ciclo.cliqueCartao(id2); // 1º clique: LER (P2)
  ciclo.cliqueCartao(id2); // 2º clique: SELECIONAR (P2 → RESOLUCAO)
  assert.equal(ciclo.revelado, true);
  assert.equal(ciclo.estado, ESTADOS.RESOLUCAO);
}

// ---------------------------------------------------------------------------
// 1. Máquina de estados completa
// ---------------------------------------------------------------------------
test('1. transição completa AGUARDANDO_INICIO → CONTAGEM_3S → JOGADA → SELECAO_EFEITOS → RESOLUCAO → AGUARDANDO_INICIO', () => {
  const { ciclo, relogio, eventos } = montarCiclo();
  assert.equal(ciclo.estado, ESTADOS.AGUARDANDO_INICIO);
  assert.equal(ciclo.timerAtivo(), false);

  assert.equal(ciclo.iniciarRodada(), true);
  assert.equal(ciclo.estado, ESTADOS.CONTAGEM_3S);
  assert.equal(relogio.ativos(), 1);

  relogio.avancarSegundos(3);
  assert.equal(ciclo.estado, ESTADOS.JOGADA);
  assert.equal(relogio.ativos(), 0);
  assert.ok(eventos.some(([nome]) => nome === 'fimContagemAguardandoJogadas'));

  assert.equal(ciclo.registrarJogada('p1', 'Pedra'), true);
  assert.equal(ciclo.estado, ESTADOS.JOGADA);
  assert.equal(ciclo.registrarJogada('p2', 'Papel'), true);
  assert.equal(ciclo.estado, ESTADOS.SELECAO_EFEITOS);
  assert.ok(eventos.some(([nome]) => nome === 'selecaoEfeitos'));

  const [e1, e2] = ciclo.efeitosSorteados;
  ciclo.cliqueCartao(e1.id);
  ciclo.cliqueCartao(e1.id);
  assert.equal(ciclo.jogadorDaVezSelecao, 'p2');
  ciclo.cliqueCartao(e2.id);
  ciclo.cliqueCartao(e2.id);
  assert.equal(ciclo.estado, ESTADOS.RESOLUCAO);
  assert.ok(eventos.some(([nome]) => nome === 'revelacaoConjunta'));

  assert.equal(ciclo.concluirResolucao({ encerrada: false }), true);
  assert.equal(ciclo.estado, ESTADOS.AGUARDANDO_INICIO);
  assert.ok(eventos.some(([nome]) => nome === 'aguardandoProximaRodada'));
  assert.equal(relogio.ativos(), 0);
});

test('1b. RESOLUCAO → FIM quando a partida encerra; teclado e iniciarRodada ficam bloqueados', () => {
  const { ciclo, relogio } = montarCiclo();
  jogarEResolver({ ciclo, relogio });
  assert.equal(ciclo.concluirResolucao({ encerrada: true }), true);
  assert.equal(ciclo.estado, ESTADOS.FIM);
  assert.equal(ciclo.partidaEncerrada, true);
  assert.equal(ciclo.iniciarRodada(), false);
  assert.equal(ciclo.registrarJogada('p1', 'Papel'), false);
  assert.equal(relogio.ativos(), 0);
});

// ---------------------------------------------------------------------------
// 2. Timer 3 s / cancelamento / sem re-sorteio / onFim tardio / zero órfãos
// ---------------------------------------------------------------------------
test('2a. ambos jogam em <3 s: cancela intervalo, NÃO re-sorteia e ignora onFim tardio', () => {
  const { ciclo, relogio, eventos } = montarCiclo();
  assert.equal(ciclo.iniciarRodada(), true);
  const idAntes = relogio.ids()[0];
  const contagemInicial = eventos.filter(([n]) => n === 'iniciarContagem').length;

  ciclo.registrarJogada('p1', 'Pedra');
  ciclo.registrarJogada('p2', 'Papel');
  assert.equal(ciclo.estado, ESTADOS.SELECAO_EFEITOS);
  const selecoesIniciais = eventos.filter(([n]) => n === 'selecaoEfeitos').length;
  assert.equal(selecoesIniciais, 1);
  assert.equal(relogio.ativos(), 0, 'intervalo deve ser cancelado imediatamente');
  assert.equal(ciclo.timerAtivo(), false);
  assert.equal(ciclo.intervalosAtivos(), 0);

  const sorteio = ciclo.efeitosSorteados.slice();
  relogio.avancarSegundos(10); // simula callbacks tardios do intervalo cancelado
  assert.equal(ciclo.estado, ESTADOS.SELECAO_EFEITOS);
  assert.deepEqual(ciclo.efeitosSorteados, sorteio, 'sem re-sorteio');
  assert.equal(eventos.filter(([n]) => n === 'iniciarContagem').length, contagemInicial);
  assert.equal(eventos.filter(([n]) => n === 'selecaoEfeitos').length, selecoesIniciais);
  assert.equal(eventos.some(([n]) => n === 'fimContagemAguardandoJogadas'), false);
  assert.equal(idAntes > 0, true);
});

test('2b. apenas um joga <3 s e o outro após 3 s: entra em JOGADA e depois seleção', () => {
  const { ciclo, relogio } = montarCiclo();
  ciclo.iniciarRodada();
  ciclo.registrarJogada('p1', 'Tesoura');
  assert.equal(ciclo.estado, ESTADOS.CONTAGEM_3S);
  relogio.avancarSegundos(3);
  assert.equal(ciclo.estado, ESTADOS.JOGADA);
  assert.equal(relogio.ativos(), 0);
  ciclo.registrarJogada('p2', 'Pedra');
  assert.equal(ciclo.estado, ESTADOS.SELECAO_EFEITOS);
  assert.equal(ciclo.jogadaP1, 'Tesoura');
  assert.equal(ciclo.jogadaP2, 'Pedra');
});

test('2c. ambos jogam após 3 s: contagem expira → JOGADA → ambas → SELECAO_EFEITOS', () => {
  const { ciclo, relogio } = montarCiclo();
  ciclo.iniciarRodada();
  relogio.avancarSegundos(3);
  assert.equal(ciclo.estado, ESTADOS.JOGADA);
  assert.equal(ciclo.registrarJogada('p1', 'Papel'), true);
  assert.equal(ciclo.registrarJogada('p2', 'Pedra'), true);
  assert.equal(ciclo.estado, ESTADOS.SELECAO_EFEITOS);
  assert.equal(relogio.ativos(), 0);
});

test('2d. T durante a contagem não reinicia o timer', () => {
  const { ciclo, relogio, eventos } = montarCiclo();
  ciclo.iniciarRodada();
  const ids = relogio.ids();
  relogio.avancar1s();
  assert.equal(ciclo.iniciarRodada(), false);
  assert.deepEqual(relogio.ids(), ids);
  assert.equal(eventos.filter(([n]) => n === 'iniciarContagem').length, 1);
  relogio.avancarSegundos(2);
  assert.equal(ciclo.estado, ESTADOS.JOGADA);
  assert.equal(relogio.ativos(), 0);
});

test('2e. zero intervalos órfãos após 10 rodadas completas', () => {
  const { ciclo, relogio } = montarCiclo();
  for (let r = 0; r < 10; r++) {
    jogarEResolver({ ciclo, relogio });
    assert.equal(ciclo.concluirResolucao({ encerrada: false }), true);
    assert.equal(ciclo.estado, ESTADOS.AGUARDANDO_INICIO);
    assert.equal(relogio.ativos(), 0, `rodada ${r + 1} deixou intervalo órfão`);
    assert.equal(ciclo.intervalosAtivos(), 0);
  }
  assert.equal(ciclo.iniciarRodada(), true);
  assert.equal(relogio.ativos(), 1);
  assert.equal(ciclo.cancelarTimer(), true);
  assert.equal(relogio.ativos(), 0);
});

test('2f. criarTimer isolado: não reinicia, limpa e não dispara onFim após cancelar', () => {
  const relogio = criarRelogioFalso();
  let fim = 0;
  const ticks = [];
  const timer = criarTimer(
    relogio.setInterval.bind(relogio),
    relogio.clearInterval.bind(relogio)
  );
  assert.equal(timer.iniciar(3, (r) => ticks.push(r), () => { fim++; }), true);
  assert.equal(timer.iniciar(3, () => {}, () => {}), false);
  assert.equal(timer.ativo(), true);
  assert.equal(timer.intervalosAtivos(), 1);
  relogio.avancarSegundos(3);
  assert.deepEqual(ticks, [3, 2, 1, 0]);
  assert.equal(fim, 1);
  assert.equal(timer.ativo(), false);

  timer.iniciar(3, () => {}, () => { fim++; });
  assert.equal(timer.cancelar(), true);
  relogio.avancarSegundos(5);
  assert.equal(fim, 1);
  assert.equal(timer.intervalosAtivos(), 0);
});

// ---------------------------------------------------------------------------
// 3. Três efeitos distintos; 1º clique LER / 2º SELECIONAR; vez; indicadores
// ---------------------------------------------------------------------------
test('3a. sortearTresEfeitos retorna 3 efeitos distintos do contrato EFEITOS (determinístico)', () => {
  for (const seq of [[0, 0, 0, 0], [0.99, 0.5, 0.1, 0.8], [0.25, 0.75, 0.4, 0.6]]) {
    const tres = sortearTresEfeitos(randomFixo(seq));
    assert.equal(tres.length, 3);
    assert.equal(new Set(tres.map((e) => e.id)).size, 3);
    for (const e of tres) assert.ok(EFEITOS.includes(e));
  }
  const a = sortearTresEfeitos(randomFixo([0.1, 0.2, 0.3]));
  const b = sortearTresEfeitos(randomFixo([0.1, 0.2, 0.3]));
  assert.deepEqual(a, b);
});

test('3b. 1º clique = LER sem selecionar; 2º clique = SELECIONAR; sem dblclick; vez P1→P2', () => {
  const { ciclo, relogio, eventos } = montarCiclo();
  assert.equal(ciclo.iniciarRodada(), true);
  ciclo.registrarJogada('p1', 'Pedra');
  ciclo.registrarJogada('p2', 'Papel');
  const [e1, e2] = ciclo.efeitosSorteados;
  assert.equal(ciclo.jogadorDaVezSelecao, 'p1');

  // 1º clique de P1: LER (não seleciona, vez continua P1)
  const r1 = ciclo.cliqueCartao(e1.id);
  assert.equal(r1.acao, 'LER');
  assert.equal(ciclo.efeitoSelecionadoPorJogador.p1, null);
  assert.equal(ciclo.jogadorDaVezSelecao, 'p1');

  // 2º clique de P1: SELECIONAR (sem dblclick) → vez P2
  const r2 = ciclo.cliqueCartao(e1.id);
  assert.equal(r2.acao, 'SELECIONAR');
  assert.equal(ciclo.efeitoSelecionadoPorJogador.p1.id, e1.id);
  assert.equal(ciclo.jogadorDaVezSelecao, 'p2');
  assert.deepEqual(ciclo.efeitoLidoPorJogador.p1, new Set([e1.id]));

  // P2: 1º lê, 2º seleciona → RESOLUCAO
  assert.equal(ciclo.cliqueCartao(e2.id).acao, 'LER');
  assert.equal(ciclo.efeitoSelecionadoPorJogador.p2, null);
  assert.equal(ciclo.cliqueCartao(e2.id).acao, 'SELECIONAR');
  assert.equal(ciclo.efeitoSelecionadoPorJogador.p2.id, e2.id);
  assert.equal(ciclo.estado, ESTADOS.RESOLUCAO);

  assert.equal(eventos.filter(([n, j]) => n === 'ler' && j === 'p1').length, 1);
  assert.equal(eventos.filter(([n, j]) => n === 'selecionar' && j === 'p1').length, 1);
  assert.equal(eventos.some(([n, j]) => n === 'avancarVez' && j === 'p2'), true);
  assert.equal(eventos.some(([n]) => n === 'dblclick'), false);
  ciclo.cancelarTimer();
});

test('3c. indicadores independentes quando P1 e P2 escolhem o mesmo cartão', () => {
  const { ciclo, relogio, eventos } = montarCiclo();
  assert.equal(ciclo.iniciarRodada(), true);
  ciclo.registrarJogada('p1', 'Pedra');
  ciclo.registrarJogada('p2', 'Papel');
  const alvo = ciclo.efeitosSorteados[0];

  ciclo.cliqueCartao(alvo.id); // P1 lê
  ciclo.cliqueCartao(alvo.id); // P1 seleciona
  assert.equal(ciclo.jogadorDaVezSelecao, 'p2');
  ciclo.cliqueCartao(alvo.id); // P2 lê o MESMO cartão
  ciclo.cliqueCartao(alvo.id); // P2 seleciona o MESMO cartão

  assert.equal(ciclo.efeitoSelecionadoPorJogador.p1, alvo);
  assert.equal(ciclo.efeitoSelecionadoPorJogador.p2, alvo);
  assert.equal(ciclo.efeitoSelecionadoPorJogador.p1, ciclo.efeitoSelecionadoPorJogador.p2);
  assert.equal(ciclo.efeitoLidoPorJogador.p1.has(alvo.id), true);
  assert.equal(ciclo.efeitoLidoPorJogador.p2.has(alvo.id), true);
  const selecoes = eventos.filter(([n]) => n === 'selecionar');
  assert.equal(selecoes.length, 2);
  assert.equal(selecoes[0][1], 'p1');
  assert.equal(selecoes[1][1], 'p2');
  ciclo.cancelarTimer();
});

test('3d. novo ciclo limpa lidos e seleções (sem acumulação de escolha entre rodadas)', () => {
  const { ciclo, relogio } = montarCiclo();
  jogarEResolver({ ciclo, relogio });
  const lidosAntes = ciclo.efeitoLidoPorJogador.p1;
  ciclo.concluirResolucao({ encerrada: false });
  jogarEResolver({ ciclo, relogio });
  assert.notEqual(ciclo.efeitoLidoPorJogador.p1, lidosAntes, 'conjunto de lidos foi recriado');
  assert.equal(ciclo.efeitoLidoPorJogador.p1.size, 1);
  assert.equal(ciclo.efeitoLidoPorJogador.p2.size, 1);
  assert.equal(ciclo.efeitoSelecionadoPorJogador.p1 !== null, true);
});

// ---------------------------------------------------------------------------
// 4. Cobertura B1: jogada registrada não revela antes da resolução conjunta
// ---------------------------------------------------------------------------
test('4. jogada registrada fica coberta até a revelação conjunta na resolução', () => {
  const { ciclo, relogio, eventos } = montarCiclo();
  assert.equal(ciclo.iniciarRodada(), true);
  assert.equal(ciclo.registrarJogada('p1', 'Pedra'), true);
  assert.equal(ciclo.revelado, false);
  assert.equal(ciclo.registrarJogada('p2', 'Papel'), true);
  assert.equal(ciclo.revelado, false, 'registrar ambas NÃO revela: falta seleção de efeitos');
  assert.equal(eventos.some(([n]) => n === 'revelacaoConjunta'), false);

  const [e1, e2] = ciclo.efeitosSorteados;
  ciclo.cliqueCartao(e1.id);
  ciclo.cliqueCartao(e1.id);
  assert.equal(ciclo.revelado, false, 'após P1 selecionar ainda não há revelação');
  ciclo.cliqueCartao(e2.id);
  assert.equal(ciclo.revelado, false, 'após 1º clique de P2 ainda não há revelação');
  ciclo.cliqueCartao(e2.id);
  assert.equal(ciclo.revelado, true, 'revelação conjunta somente após 2º clique de P2');
  const rev = eventos.find(([n]) => n === 'revelacaoConjunta');
  assert.equal(rev[1].p1, 'Pedra');
  assert.equal(rev[1].p2, 'Papel');
});

// ---------------------------------------------------------------------------
// 5. Efeitos visíveis a todos sem acumulação (limpeza só no início da próxima)
// ---------------------------------------------------------------------------
test('5. efeitos visíveis substituem (não acumulam); limpeza só ao iniciar próxima rodada', () => {
  const { ciclo, relogio, eventos } = montarCiclo();
  jogarEResolver({ ciclo, relogio });
  ciclo.exibirEfeitosVisiveis('Rodada 1: Força + Sorte');
  assert.equal(ciclo.efeitosVisiveis, 'Rodada 1: Força + Sorte');

  ciclo.exibirEfeitosVisiveis('Rodada 2: Sacrifício');
  assert.equal(ciclo.efeitosVisiveis, 'Rodada 2: Sacrifício', 'substitui, sem acumular');
  assert.equal(eventos.filter(([n]) => n === 'efeitosVisiveis').length, 2);

  ciclo.concluirResolucao({ encerrada: false });
  assert.equal(ciclo.efeitosVisiveis, 'Rodada 2: Sacrifício', 'concluirResolucao NÃO limpa');

  assert.equal(ciclo.iniciarRodada(), true);
  assert.equal(ciclo.efeitosVisiveis, '', 'limpeza acontece no início da próxima rodada');
  ciclo.cancelarTimer();
});

// ---------------------------------------------------------------------------
// 6. Mesma tecla T inicia a próxima rodada; Shift + tecla funciona
// ---------------------------------------------------------------------------
test('6a. mesma tecla T (e Shift+T) inicia rodadas consecutivas via teclaParaJogada', () => {
  const { ciclo, relogio } = montarCiclo();
  for (const key of ['t', 'T']) {
    assert.equal(ciclo.estado, ESTADOS.AGUARDANDO_INICIO);
    const acao = ciclo.teclaParaJogada(key);
    assert.equal(acao.tipo, 'iniciar');
    assert.equal(ciclo.iniciarRodada(), true);
    assert.equal(ciclo.estado, ESTADOS.CONTAGEM_3S);
    assert.equal(ciclo.registrarJogada('p1', 'Pedra'), true);
    assert.equal(ciclo.registrarJogada('p2', 'Papel'), true);
    const [e1, e2] = ciclo.efeitosSorteados;
    ciclo.cliqueCartao(e1.id);
    ciclo.cliqueCartao(e1.id);
    ciclo.cliqueCartao(e2.id);
    ciclo.cliqueCartao(e2.id);
    assert.equal(ciclo.estado, ESTADOS.RESOLUCAO);
    assert.equal(ciclo.concluirResolucao({ encerrada: false }), true);
    assert.equal(ciclo.estado, ESTADOS.AGUARDANDO_INICIO);
    assert.equal(relogio.ativos(), 0);
  }
});

test('6b. Shift + tecla de jogada (e.key maiúsculo) normaliza e registra corretamente', () => {
  const { ciclo, relogio } = montarCiclo();
  assert.equal(normalizarTecla('W'), 'w');
  assert.equal(normalizarTecla('T'), 't');
  assert.equal(normalizarTecla('A'), 'a');

  assert.equal(ciclo.iniciarRodada(), true);
  const a1 = ciclo.teclaParaJogada('D'); // Shift+D = Pedra (P1)
  const a2 = ciclo.teclaParaJogada('J'); // Shift+J = Papel (P2)
  assert.equal(a1.tipo, 'jogada');
  assert.equal(a1.jogador, 'p1');
  assert.equal(a1.jogada, 'Pedra');
  assert.equal(a2.tipo, 'jogada');
  assert.equal(a2.jogador, 'p2');
  assert.equal(a2.jogada, 'Papel');
  assert.equal(ciclo.registrarJogada(a1.jogador, a1.jogada), true);
  assert.equal(ciclo.registrarJogada(a2.jogador, a2.jogada), true);
  assert.equal(ciclo.estado, ESTADOS.SELECAO_EFEITOS);
  assert.equal(ciclo.jogadaP1, 'Pedra');
  assert.equal(ciclo.jogadaP2, 'Papel');
  relogio.avancarSegundos(3);
  assert.equal(ciclo.estado, ESTADOS.SELECAO_EFEITOS, 'onFim tardio não altera estado');
});

test('6c. A6: bloqueia setas/espaço/PageUp/PageDown, preserva Tab e teclas de jogo', () => {
  for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'PageUp', 'PageDown', 'Home', 'End']) {
    assert.equal(bloquearScroll(normalizarTecla(k)), true, `deve bloquear ${k}`);
  }
  for (const k of ['Tab', 'w', 'T', 'Enter', 'Escape']) {
    assert.equal(bloquearScroll(normalizarTecla(k)), false, `não deve bloquear ${k}`);
  }
});
