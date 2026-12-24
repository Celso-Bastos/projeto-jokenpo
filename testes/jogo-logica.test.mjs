// Testes da Fase 3 — lógica pura do JOKENPO (jogo-logica.mjs).
// Runner: `node --test projeto-jokenpo/testes/jogo-logica.test.mjs`
// Nativas de `node:test` + `node:assert` — zero dependências, sem instalação.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  determinarVencedor,
  calcularDano,
  aplicarDano,
  estaEncerrado,
  DANO_BASE,
  JOGADAS_VALIDAS
} from '../jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs';

// ---------------------------------------------------------------------------
// determinarVencedor — tabela completa de vitórias do Jogador 1
// ---------------------------------------------------------------------------
test('determinarVencedor: tabela completa — 3 vitórias de P1', () => {
  const vitoriasP1 = [
    ['Tesoura', 'Papel'], // tesoura corta papel
    ['Papel', 'Pedra'],   // papel embrulha pedra
    ['Pedra', 'Tesoura']  // pedra quebra tesoura
  ];
  for (const [j1, j2] of vitoriasP1) {
    assert.equal(determinarVencedor(j1, j2), 'P1', `${j1} x ${j2} deveria ser P1`);
  }
});

test('determinarVencedor: tabela completa — 3 vitórias de P2', () => {
  const vitoriasP2 = [
    ['Papel', 'Tesoura'],
    ['Pedra', 'Papel'],
    ['Tesoura', 'Pedra']
  ];
  for (const [j1, j2] of vitoriasP2) {
    assert.equal(determinarVencedor(j1, j2), 'P2', `${j1} x ${j2} deveria ser P2`);
  }
});

test('determinarVencedor: empates — pedra/papel/tesoura iguais', () => {
  for (const jogada of ['Pedra', 'Papel', 'Tesoura']) {
    assert.equal(determinarVencedor(jogada, jogada), 'EMPATE', `${jogada} x ${jogada}`);
  }
});

// ---------------------------------------------------------------------------
// Jogadas inválidas → Error (nunca retorno silencioso)
// ---------------------------------------------------------------------------
test('determinarVencedor: jogada null/undefined/inválida lança Error', () => {
  const invalidas = [null, undefined, '', 'papel', 'PEDRA', 'Pedraa', 0, 123, {}];
  for (const invalida of invalidas) {
    assert.throws(
      () => determinarVencedor(invalida, 'Pedra'),
      (erro) => erro instanceof Error && /inválida/i.test(erro.message),
      `jogadaP1=${JSON.stringify(invalida)} deveria lançar Error`
    );
    assert.throws(
      () => determinarVencedor('Pedra', invalida),
      (erro) => erro instanceof Error && /inválida/i.test(erro.message),
      `jogadaP2=${JSON.stringify(invalida)} deveria lançar Error`
    );
  }
});

// ---------------------------------------------------------------------------
// calcularDano — os 3 resultados
// ---------------------------------------------------------------------------
test('calcularDano: vitória de P1 → dano P1=0, P2=DANO_BASE', () => {
  assert.deepEqual(calcularDano('P1'), { danoP1: 0, danoP2: DANO_BASE });
  assert.deepEqual(calcularDano('P1'), { danoP1: 0, danoP2: 2 });
});

test('calcularDano: vitória de P2 → dano P1=DANO_BASE, P2=0', () => {
  assert.deepEqual(calcularDano('P2'), { danoP1: DANO_BASE, danoP2: 0 });
  assert.deepEqual(calcularDano('P2'), { danoP1: 2, danoP2: 0 });
});

test('calcularDano: empate → 0/0', () => {
  assert.deepEqual(calcularDano('EMPATE'), { danoP1: 0, danoP2: 0 });
});

test('calcularDano: DANO_BASE exportado vale 2 (regra da ajuda: -2 PV)', () => {
  assert.equal(DANO_BASE, 2);
});

test('calcularDano: parâmetro efeitos (reservado à Fase 4) é aceito sem alterar o dano', () => {
  assert.deepEqual(calcularDano('P1', {}), { danoP1: 0, danoP2: 2 });
  assert.deepEqual(calcularDano('EMPATE', {}), { danoP1: 0, danoP2: 0 });
});

test('calcularDano: resultado inválido lança Error', () => {
  for (const invalido of [null, undefined, 'p1', 'VENCEDOR', 1]) {
    assert.throws(
      () => calcularDano(invalido),
      (erro) => erro instanceof Error,
      `resultado=${JSON.stringify(invalido)} deveria lançar Error`
    );
  }
});

// ---------------------------------------------------------------------------
// aplicarDano — piso em 0 e dano nulo
// ---------------------------------------------------------------------------
test('aplicarDano: aplica dano normal sem mudar quem não sofre dano', () => {
  assert.equal(aplicarDano(10, 2), 8);
  assert.equal(aplicarDano(8, 2), 6);
  assert.equal(aplicarDano(2, 2), 0);
});

test('aplicarDano: a vida nunca fica negativa (caso limite 0)', () => {
  assert.equal(aplicarDano(1, 2), 0);
  assert.equal(aplicarDano(0, 2), 0);
  assert.equal(aplicarDano(0, 10), 0);
});

test('aplicarDano: dano 0 não muda a vida', () => {
  assert.equal(aplicarDano(5, 0), 5);
  assert.equal(aplicarDano(10, 0), 10);
  assert.equal(aplicarDano(0, 0), 0);
});

// ---------------------------------------------------------------------------
// estaEncerrado — limites
// ---------------------------------------------------------------------------
test('estaEncerrado: 1 → aplicar dano → 0 encerra; 1 não encerra', () => {
  const vidaAposDano = aplicarDano(1, 2); // = 0
  assert.equal(vidaAposDano, 0);
  assert.equal(estaEncerrado(vidaAposDano), true);
  assert.equal(estaEncerrado(1), false);
  assert.equal(estaEncerrado(10), false);
  assert.equal(estaEncerrado(0), true);
});

// ---------------------------------------------------------------------------
// Constante de jogadas válidas (contrato do módulo)
// ---------------------------------------------------------------------------
test('JOGADAS_VALIDAS: exatamente Tesoura, Papel e Pedra (congelado)', () => {
  assert.deepEqual([...JOGADAS_VALIDAS], ['Tesoura', 'Papel', 'Pedra']);
  assert.ok(Object.isFrozen(JOGADAS_VALIDAS));
  for (const jogada of JOGADAS_VALIDAS) {
    // toda jogada válida é aceita sem lançar Error
    assert.doesNotThrow(() => determinarVencedor(jogada, jogada));
  }
});
