// Smoke da Fase 5 (tarefa 5.3) — guardas de JKP.html sem localStorage / sem
// dados da partida: em vez de exibir "null", a página redireciona ao menu e não
// registra o jogo. NÃO requer navegador nem dependência.
// Execução: `node projeto-jokenpo/testes/guarda-localstorage.smoke.mjs`
// Cada cenário reexecuta o JKP.js real com uma query string (?cenario=...),
// que o carregador ESM do Node trata como módulo independente (cache-busting).
import assert from 'node:assert/strict';

// ---------- stubs mínimos de browser (mesmo padrão do fluxo-jogo.smoke) ----------
function novoElemento(tag = 'div') {
  return {
    tagName: tag,
    id: '',
    textContent: '',
    innerText: '',
    src: '',
    type: '',
    style: {},
    attrs: {},
    filhos: [],
    listeners: {},
    firstChild: null,
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(tipo, fn) { (this.listeners[tipo] ||= []).push(fn); },
    appendChild(f) { this.filhos.push(f); this.firstChild ??= f; return f; },
    insertBefore(f) { this.filhos.unshift(f); this.firstChild = f; return f; },
    disparar(tipo, evento = {}) { (this.listeners[tipo] || []).forEach((fn) => fn(evento)); }
  };
}

const elementos = new Map();
const criados = [];
const handlers = { DOMContentLoaded: [], keydown: [], keyup: [] };
const localizacoes = [];

globalThis.document = {
  addEventListener(tipo, fn) { (handlers[tipo] ||= []).push(fn); },
  getElementById(id) {
    if (!elementos.has(id)) elementos.set(id, novoElemento());
    return elementos.get(id);
  },
  createElement(tag) { const el = novoElemento(tag); criados.push(el); return el; }
};
globalThis.window = { location: { replace(url) { localizacoes.push(url); } } };
// localStorage é redefinido em cada cenário, abaixo.

const urlJkp = new URL('../jogo turno/jogo-de-turno/DUELO_JKP/JKP.js', import.meta.url).href;

// Nada de "null" na tela: o elemento pode nem ser criado, mas nunca com "null".
function nuncaNull(id) {
  const el = elementos.get(id);
  if (el === undefined) return true;
  return el.innerText !== 'null' && el.textContent !== 'null';
}

function rodarCenario(nome) {
  handlers.DOMContentLoaded.forEach((fn) => fn());
  console.log(`[${nome}] redirecionamentos: ${localizacoes.length} | ` +
    `listeners keydown: ${handlers.keydown.length} | ` +
    `nomes sem "null": ${nuncaNull('nomejogador1') && nuncaNull('nomejogador2')}`);
}

// ---------------------------------------------------------------------------
// Cenário A: localStorage SEM os dados da partida (getItem → null)
// ---------------------------------------------------------------------------
globalThis.localStorage = { getItem: () => null };
await import(`${urlJkp}?cenario=A`);
rodarCenario('A sem dados');
assert.deepEqual(localizacoes, ['../index.html'], 'A: redireciona ao menu');
assert.equal(handlers.keydown.length, 0, 'A: nenhum listener de jogo registrado');
assert.ok(nuncaNull('nomejogador1'), 'A: nome do P1 nunca vira "null"');
assert.ok(nuncaNull('nomejogador2'), 'A: nome do P2 nunca vira "null"');
assert.ok(
  !criados.some((el) => el.id === 'feedbackRodada'),
  'A: nenhuma UI de jogo criada'
);

// ---------------------------------------------------------------------------
// Cenário B: localStorage INDISPONÍVEL (getItem lança — ex.: modo privado)
// ---------------------------------------------------------------------------
globalThis.localStorage = {
  getItem() { throw new Error('StorageBlocked'); }
};
await import(`${urlJkp}?cenario=B`);
rodarCenario('B storage indisponível');
assert.equal(localizacoes.length, 2, 'B: redireciona ao menu');
assert.equal(localizacoes[1], '../index.html', 'B: destino é o menu');
assert.equal(handlers.keydown.length, 0, 'B: nenhum listener de jogo registrado');
assert.ok(nuncaNull('nomejogador1') && nuncaNull('nomejogador2'), 'B: sem "null"');

// ---------------------------------------------------------------------------
// Cenário C: nomes em BRANCO (string vazia/só espaços salvos pelo formulário)
// ---------------------------------------------------------------------------
globalThis.localStorage = {
  getItem: (chave) => (chave === 'jogador1' ? '   ' : 'Bob')
};
await import(`${urlJkp}?cenario=C`);
rodarCenario('C nome em branco');
assert.equal(localizacoes.length, 3, 'C: redireciona ao menu');
assert.equal(localizacoes[2], '../index.html', 'C: destino é o menu');
assert.equal(handlers.keydown.length, 0, 'C: nenhum listener de jogo registrado');
assert.ok(nuncaNull('nomejogador1') && nuncaNull('nomejogador2'), 'C: sem "null"');

// ---------------------------------------------------------------------------
// Cenário D (controle): dados VÁLIDOS → sem redirect, nomes exibidos, jogo ativo
// ---------------------------------------------------------------------------
globalThis.localStorage = {
  getItem: (chave) => (chave === 'jogador1' ? 'Alice' : 'Bob')
};
await import(`${urlJkp}?cenario=D`);
const redirecionamentosAntes = localizacoes.length;
rodarCenario('D dados válidos');
assert.equal(localizacoes.length, redirecionamentosAntes, 'D: NÃO redireciona');
assert.equal(handlers.keydown.length, 1, 'D: exatamente 1 listener de jogo registrado');
assert.equal(elementos.get('nomejogador1').innerText, 'Alice', 'D: nome do P1 exibido');
assert.equal(elementos.get('nomejogador2').innerText, 'Bob', 'D: nome do P2 exibido');
assert.ok(
  criados.some((el) => el.id === 'feedbackRodada'),
  'D: UI de jogo criada normalmente'
);

console.log('');
console.log('GUARDA LOCALSTORAGE F5: 4/4 cenarios PASSARAM (A/B/C redirecionam, D joga)');
