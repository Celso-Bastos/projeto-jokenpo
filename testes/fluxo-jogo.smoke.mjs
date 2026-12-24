// Smoke test de integração da Fase 3+4+5 — NÃO requer navegador nem dependência.
// Carrega o JKP.js real como módulo ESM com um stub mínimo de DOM e simula o
// fluxo completo do teclado: rodadas -> HP na tela -> fim de partida ->
// "Jogar novamente" -> efeitos de bênção/maldição na F4 -> timer/teclado/fluxo na F5.
// Execução: `node projeto-jokenpo/testes/fluxo-jogo.smoke.mjs`
// As 8 verificações originais da F3 permanecem válidas; a F4 acrescenta a 9;
// a F5 acrescenta 10 a 14 (preventDefault, 10 rodadas sem intervalo órfão,
// timerSet, e.repeat/keyup e fluxo resultado -> menu).
import assert from 'node:assert/strict';

// ---------- stubs mínimos de browser ----------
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
globalThis.localStorage = { getItem: (chave) => (chave === 'jogador1' ? 'Alice' : 'Bob') };

// ---------- F5: harness de setInterval/clearInterval (tarefa 5.1) ----------
// Substitui os timers globais por um armazenamento manual: permite contar os
// intervalos ATIVOS e "tickar" a contagem sem esperar tempo real. Qualquer
// setInterval criado pelo jogo fica visível em `intervalosAtivos` (um intervalo
// órfão após as 10 rodadas reprovaria a verificação [11]).
const intervalosAtivos = new Map();
let proximoIdIntervalo = 1;
globalThis.setInterval = (fn, ms) => {
  const id = proximoIdIntervalo++;
  intervalosAtivos.set(id, { fn, ms });
  return id;
};
globalThis.clearInterval = (id) => {
  intervalosAtivos.delete(id);
};
const tickContagem = () => {
  for (const { fn } of [...intervalosAtivos.values()]) fn();
};

// ---------- F4: sorteio de efeitos DETERMINÍSTICO para as verificações ----------
// JKP.js chama sortearEfeitos() com o padrão Math.random; trocando-o aqui o
// sorteio vira reproduzível e as verificações originais da F3 (dano base 2)
// continuam válidas. Fila: 24 primeiras chamadas = 6 rodadas com efeitos
// NEUTROS para o desfecho dessas rodadas (P1: Escudo abençoado + Escudo
// amaldiçoado; P2: Força + Sacrifício — nenhum age em vitória de P1 nem em
// empate); da 25ª em diante: Força + Sacrifício nos dois lados (age na F9).
let chamadasRandom = 0;
globalThis.Math.random = () => {
  const pos = chamadasRandom % 4;
  chamadasRandom += 1;
  return chamadasRandom <= 24
    ? [0.4, 0.4, 0.1, 0.1][pos]
    : [0, 0, 0, 0][pos]; // rodada da verificação 9: efeitos que AGEM
};

// ---------- carrega o JKP.js real (que importa ./jogo-logica.mjs) ----------
const urlJkp = new URL('../jogo turno/jogo-de-turno/DUELO_JKP/JKP.js', import.meta.url);
await import(urlJkp.href);

const porId = (id) => elementos.get(id) ?? criados.find((e) => e.id === id);
const hp1 = porId('hpPlayer1');
const hp2 = porId('hpPlayer2');

const IMG1_INICIAL = '../DUELO_JKP/IMAGENS_JKP/papelreal.png';
const IMG2_INICIAL = '../DUELO_JKP/IMAGENS_JKP/tesourareal.png';

// 1) carga: HP inicializado via textContent (sem <h4> injetado)
assert.equal(hp1.textContent, '10', 'HP1 inicial deve ser 10');
assert.equal(hp2.textContent, '10', 'HP2 inicial deve ser 10');
assert.equal(hp1.filhos.length, 0, 'nenhum filho (h4) injetado no span de HP');
console.log('[1] carga OK - HP1/HP2 =', hp1.textContent, '/', hp2.textContent,
  '| filhos do span:', hp1.filhos.length);

// 2) listeners de DOMContentLoaded (botao voltar + teclado)
handlers.DOMContentLoaded.forEach((fn) => fn());
const botaoVoltar = porId('voltar'); // so existe apos o 1o listener (dentro do handler)
const feedback = criados.find((e) => e.id === 'feedbackRodada'); // criados no 2o listener
const botaoNovo = criados.find((e) => e.id === 'jogarNovamente');
const img1 = porId('imagemDinamica1'); // mapeadas dentro do 2o listener
const img2 = porId('imagemDinamica2');
assert.ok(feedback, 'feedback da rodada deve ter sido criado em runtime');
assert.ok(botaoNovo, 'botao Jogar novamente deve ter sido criado em runtime');
assert.ok(botaoVoltar.listeners.click?.length, 'botao voltar deve ter listener');
console.log('[2] DOMContentLoaded OK - listeners disparados:', handlers.DOMContentLoaded.length);

// 3) rodada: P1 Tesoura (w) x P2 Papel (j) -> P1 vence -> P2 -2 PV
// F5: os eventos agora carregam preventDefault (o jogo chama e.preventDefault
// nas teclas do jogo) e repeat: false por padrão (o auto-repeat é testado à
// parte em [13] via `tecla('w', { repeat: true })`).
const tecla = (k, extra = {}) =>
  handlers.keydown.forEach((fn) =>
    fn({ key: k, repeat: false, preventDefault() {}, ...extra })
  );
const solta = (k) => handlers.keyup.forEach((fn) => fn({ key: k, preventDefault() {} })); // F4: libera tecla
tecla('w');
assert.ok(img1.src.includes('tesoura'), 'imagem P1 muda ao pressionar w');
tecla('j');
assert.equal(hp2.textContent, '8', 'P2 deve cair para 8 PV');
assert.equal(hp1.textContent, '10', 'P1 nao sofre dano');
assert.match(feedback.textContent, /venceu a rodada/, 'feedback visual da rodada');
assert.equal(img1.src, IMG1_INICIAL, 'imagem P1 resetada apos rodada');
assert.equal(img2.src, IMG2_INICIAL, 'imagem P2 resetada apos rodada');
console.log('[3] rodada 1 OK - HP2 =', hp2.textContent,
  '| feedback:', JSON.stringify(feedback.textContent));

// 3b) F4: os efeitos sorteados da rodada aparecem nos slots existentes
const slot1 = porId('habilidadesJogador1');
const slot2 = porId('habilidadesJogador2');
assert.equal(slot1.textContent, 'Escudo abençoado (bênção) + Escudo amaldiçoado (maldição)',
  'slot P1 mostra os 2 efeitos sorteados da rodada');
assert.equal(slot2.textContent, 'Força (bênção) + Sacrifício (maldição)',
  'slot P2 mostra os 2 efeitos sorteados da rodada');
console.log('[3b] slots de efeitos OK -', JSON.stringify(slot1.textContent), '/',
  JSON.stringify(slot2.textContent));

// 4) repete ate P2 chegar a 0 (mais 4 vitorias de P1)
for (let i = 0; i < 4; i++) { tecla('w'); tecla('j'); }
assert.equal(hp2.textContent, '0', 'P2 deve chegar a 0 PV');
assert.match(feedback.textContent, /FIM DE PARTIDA/, 'mensagem de fim de partida');
assert.equal(botaoNovo.style.display, 'inline-block', 'botao Jogar novamente visivel');
assert.equal(botaoNovo.textContent, 'Jogar novamente');
console.log('[4] fim de partida OK -', JSON.stringify(feedback.textContent),
  '| botao:', botaoNovo.style.display);

// 5) teclado bloqueado apos o fim
tecla('w'); tecla('j');
assert.equal(hp2.textContent, '0', 'nenhum dano apos fim de partida');
assert.equal(hp1.textContent, '10');
console.log('[5] teclado bloqueado OK apos fim');

// 6) "Jogar novamente" reinicia tudo sem recarregar a pagina
botaoNovo.disparar('click');
assert.equal(hp1.textContent, '10', 'HP1 reiniciado');
assert.equal(hp2.textContent, '10', 'HP2 reiniciado');
assert.equal(img1.src, IMG1_INICIAL, 'imagem P1 reiniciada');
assert.equal(img2.src, IMG2_INICIAL, 'imagem P2 reiniciada');
assert.equal(feedback.textContent, '', 'feedback limpo');
assert.equal(botaoNovo.style.display, 'none', 'botao oculto de novo');
assert.equal(slot1.textContent, '', 'slots de efeitos limpos no reinício');
assert.equal(slot2.textContent, '', 'slots de efeitos P2 limpos no reinício');
console.log('[6] Jogar novamente OK - HPs =', hp1.textContent, '/', hp2.textContent);

// 7) nova partida jogavel apos reinicio + empate nao da dano
tecla('a');
tecla('j');
assert.equal(hp1.textContent, '10', 'empate: P1 sem dano');
assert.equal(hp2.textContent, '10', 'empate: P2 sem dano');
assert.match(feedback.textContent, /Empate/, 'feedback de empate');
console.log('[7] pos-reinicio + empate OK -', JSON.stringify(feedback.textContent));

// 8) botao voltar segue funcional
botaoVoltar.disparar('click');
assert.deepEqual(localizacoes, ['../index.html'], 'voltar navega ao index');
console.log('[8] botao voltar OK - location.replace ->', localizacoes[0]);

// 9) F4: rodada em que os efeitos AGEM (a fila de random troca após as 6
//    rodadas neutras): ambos com Força + Sacrifício; P1 vence (w x j) e o
//    oponente sofre 2 (base) + 1 (Força) + 3 (Sacrifício) = 6 PV.
//    Libera as teclas pressionadas no check 7 para a rodada ser exatamente 1.
solta('a');
solta('j');
tecla('w');
tecla('j');
assert.equal(hp2.textContent, '4', 'P2 deve cair de 10 para 4 PV (2+1+3 = 6 de dano)');
assert.equal(hp1.textContent, '10', 'vencedor não sofre dano (Sacrifício -1 limitado ao piso 0)');
assert.match(slot1.textContent, /Força \(bênção\) \+ Sacrifício \(maldição\)/,
  'slot P1 atualizado com os efeitos novos da rodada');
assert.match(slot2.textContent, /Força \(bênção\) \+ Sacrifício \(maldição\)/,
  'slot P2 atualizado com os efeitos novos da rodada');
assert.match(feedback.textContent, /Efeitos que agiram/, 'feedback lista os efeitos que agiram');
assert.match(feedback.textContent, /Jogador 1: Força, Sacrifício/, 'efeitos ativos do vencedor');
assert.match(feedback.textContent, /Jogador 2: nenhum/, 'perdedor sem efeito ativo neste resultado');
console.log('[9] F4 efeitos OK - HP2 =', hp2.textContent,
  '| feedback:', JSON.stringify(feedback.textContent));

// ---------------------------------------------------------------------------
// FASE 5 — verificações 10 a 14 (timer, teclado e fluxo)
// ---------------------------------------------------------------------------

// [10] F5 (tarefa 5.2): preventDefault só nas teclas do jogo
solta('w'); solta('j'); // libera as teclas presas no check 9 (senão o spy
                        // com 'w' e 'j' ainda marcados resolveria uma rodada)
let preventJogo = 0;
handlers.keydown.forEach((fn) =>
  fn({ key: 'w', repeat: false, preventDefault() { preventJogo += 1; } })
);
assert.equal(preventJogo, 1, 'tecla do jogo (w) chama preventDefault');
let preventFora = 0;
handlers.keydown.forEach((fn) =>
  fn({ key: 'k', repeat: false, preventDefault() { preventFora += 1; } })
);
assert.equal(preventFora, 0, 'tecla fora do jogo (k) NÃO chama preventDefault');
assert.equal(intervalosAtivos.size, 0, 'nenhum intervalo criado pelo teclado comum');
console.log('[10] F5 preventDefault OK - w chamou', preventJogo,
  'x | tecla fora do jogo chamou', preventFora, 'x');

// [11] F5 (critério de aceitação): 10 rodadas sem NENHUM setInterval criado —
// nenhum intervalo órfão. As rodadas são empates (0 dano) para a partida seguir viva.
const chamadasAntes10 = chamadasRandom;
const hp1Antes10 = hp1.textContent;
const hp2Antes10 = hp2.textContent;
for (let i = 0; i < 10; i++) {
  solta('w'); solta('j');
  tecla('a'); tecla('j'); // Papel x Papel -> EMPATE (0 dano)
}
assert.equal(chamadasRandom, chamadasAntes10 + 40,
  '10 rodadas resolvidas (4 chamadas de random por rodada)');
assert.equal(hp1.textContent, hp1Antes10, 'empates não alteram HP1');
assert.equal(hp2.textContent, hp2Antes10, 'empates não alteram HP2');
assert.match(feedback.textContent, /Empate \(Papel × Papel\)/, 'feedback da última rodada');
assert.match(feedback.textContent, /Placar: 1 × 0/,
  'placar inalterado por empates (reinício no check 6 zera; check 9 fez 1)');
assert.equal(intervalosAtivos.size, 0,
  'CRITÉRIO: nenhum setInterval órfão após 10 rodadas');
console.log('[11] F5 10 rodadas OK - HP =', hp1.textContent, '/', hp2.textContent,
  '| rodadas totais na partida: 17 | intervalos ativos:', intervalosAtivos.size);

// [12] F5 (tarefa 5.1): timerSet — UM intervalo por contagem, sem reinício a
// cada keydown, decremento real e clearInterval ao fim.
solta('a'); solta('j'); // solta as teclas presas no loop [11]
const chamadasAntesT = chamadasRandom;
const contagem = porId('contagem');
tecla('t');
assert.equal(intervalosAtivos.size, 1, 't inicia UMA contagem');
const infoContagem = [...intervalosAtivos.values()][0];
assert.equal(infoContagem.ms, 1000, 'intervalo de 1000 ms');
assert.equal(contagem.textContent, '00:03', 'contador inicia em 00:03');
tickContagem();
assert.equal(contagem.textContent, '00:02', 'decrementa para 00:02');
tecla('t'); // nova pressão DURANTE a contagem
assert.equal(intervalosAtivos.size, 1, 'NÃO reinicia a cada keydown (1 intervalo só)');
assert.equal(contagem.textContent, '00:02', 'continua de onde parou (não resetou para 00:03)');
tickContagem(); // 00:01
tickContagem(); // 00:00 + clearInterval
assert.equal(contagem.textContent, '00:00', 'fim da contagem em 00:00');
assert.equal(intervalosAtivos.size, 0, 'clearInterval ao fim — zero intervalos órfãos');
tecla('t'); // nova contagem depois de terminar
tecla('t'); // repetição durante a nova contagem
assert.equal(intervalosAtivos.size, 1, 'nova contagem única após o fim');
tickContagem(); tickContagem(); tickContagem();
assert.equal(intervalosAtivos.size, 0, 'segunda contagem também limpa');
solta('t');
assert.equal(chamadasRandom, chamadasAntesT, 'o timer não resolve rodadas');
console.log('[12] F5 timer OK - contagem 00:03 -> 00:00, 1 intervalo, 2 contagens limpas |',
  'intervalos ativos:', intervalosAtivos.size);

// [13] F5 (tarefa 5.2): keyup funcional + auto-repeat (e.repeat) ignorado
// (a) keyup: tecla solta não "joga sozinha" na rodada seguinte
tecla('w'); // P1: Tesoura (imagem sai do inicial)
tecla('i'); // P2: Tesoura -> EMPATE resolve e restaura as imagens
assert.match(feedback.textContent, /Empate \(Tesoura × Tesoura\)/, 'rodada w x i resolveu');
const fbK = feedback.textContent;
const chamadasK = chamadasRandom;
solta('w'); solta('i'); // SOLTA as duas
tecla('i'); // só P2 joga de novo — P1 foi solto
assert.equal(chamadasRandom, chamadasK,
  'keyup OK: P1 solto não joga sozinho → nenhuma rodada nova');
assert.equal(feedback.textContent, fbK, 'feedback intacto (nenhuma rodada nova)');
solta('i');
// (b) auto-repeat ignorado
const chamadasR = chamadasRandom;
tecla('w', { repeat: true }); // auto-repeat de 'w' — deve ser ignorado
assert.equal(img1.src, IMG1_INICIAL, 'auto-repeat NÃO registra jogada (imagem intacta)');
tecla('j'); // só P2 joga
assert.equal(chamadasRandom, chamadasR,
  'sem rodada: P1 não jogou porque o repeat foi ignorado');
solta('j');
tecla('a'); // pressão NORMAL de P1 -> Papel x Papel -> EMPATE
assert.equal(chamadasRandom, chamadasR + 4,
  'pressão normal resolve a rodada (1 sorteio = 4 chamadas de random)');
solta('a'); solta('j');
console.log('[13] F5 repeat/keyup OK - keyup e e.repeat bloqueiam rodada indevida;',
  'pressão normal resolve a rodada');

// [14] F5 (tarefa 5.4 + critério): resultado -> menu sem refresh manual
tecla('w'); tecla('j'); // Tesoura x Papel -> P1 vence -> 6 PV -> HP2 0 -> FIM
assert.equal(hp2.textContent, '0', 'P2 chega a 0 PV');
assert.equal(hp1.textContent, '10', 'P1 vence sem sofrer dano (Sacrifício -1 limitado ao piso 0)');
assert.match(feedback.textContent, /FIM DE PARTIDA/, 'fim de partida exibido');
assert.match(feedback.textContent, /Placar final: 2 × 0/,
  'placar final 2 x 0 (check 9 + esta rodada, após o reinício do check 6)');
assert.equal(botaoNovo.style.display, 'inline-block', 'botão Jogar novamente visível');
botaoVoltar.disparar('click');
assert.equal(localizacoes.length, 2, 'voltar navega de novo (1 no check 8 + 1 agora)');
assert.equal(localizacoes[1], '../index.html', 'resultado -> menu (sem refresh)');
assert.equal(intervalosAtivos.size, 0, 'CRITÉRIO final: zero setInterval órfão');
console.log('[14] F5 fluxo OK -', JSON.stringify(feedback.textContent),
  '| location:', localizacoes[1], '| intervalos:', intervalosAtivos.size);

console.log('');
console.log('SMOKE TEST F3: 8/8 verificacoes PASSARAM');
console.log('SMOKE TEST F4: 1/1 verificacao PASSOU (rodada com efeitos que agem)');
console.log('SMOKE TEST F5: 5/5 verificacoes PASSARAM (preventDefault, 10 rodadas sem intervalo, timer, repeat/keyup, fluxo resultado->menu)');
