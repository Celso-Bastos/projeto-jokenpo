// Testes da Fase 4 — bênçãos e maldições (jogo-logica.mjs).
// Runner: `node --test projeto-jokenpo/testes/efeitos.test.mjs`
// Nativas de `node:test` + `node:assert` — zero dependências, sem instalação.
// As 15 verificações originais da Fase 3 ficam intactas em jogo-logica.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  EFEITOS,
  sortearEfeitos,
  calcularDano,
  efeitosAtivos,
  DANO_BASE
} from '../jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs';

// Atalho: calcula o dano de uma rodada com os efeitos dados como ids.
// `undefined` = sem efeito naquele campo.
function rodada(resultado, p1 = {}, p2 = {}) {
  return calcularDano(resultado, { p1, p2 });
}

// ---------------------------------------------------------------------------
// Modelo de dados (tarefa 4.1)
// ---------------------------------------------------------------------------
test('EFEITOS: os 6 efeitos exatos da ajuda — 3 bênçãos + 3 maldições, congelados', () => {
  assert.equal(EFEITOS.length, 6);
  assert.ok(Object.isFrozen(EFEITOS));
  const bencoes = EFEITOS.filter((efeito) => efeito.tipo === 'bencao');
  const maldicoes = EFEITOS.filter((efeito) => efeito.tipo === 'maldicao');
  assert.deepEqual(
    bencoes.map((efeito) => efeito.id),
    ['forca', 'escudoAbencaoado', 'sorte']
  );
  assert.deepEqual(
    maldicoes.map((efeito) => efeito.id),
    ['sacrificio', 'escudoAmaldicoado', 'maldicaoDoAzar']
  );
  assert.deepEqual(
    EFEITOS.map((efeito) => efeito.nome),
    ['Força', 'Escudo abençoado', 'Sorte', 'Sacrifício', 'Escudo amaldiçoado', 'Maldição do azar']
  );
  for (const efeito of EFEITOS) {
    assert.ok(Object.isFrozen(efeito), `${efeito.id} deve ser congelado`);
    assert.equal(typeof efeito.id, 'string');
    assert.equal(typeof efeito.nome, 'string');
    assert.equal(typeof efeito.descricao, 'string');
    assert.ok(efeito.descricao.length > 0, `${efeito.id} sem descrição`);
    assert.ok(
      efeito.tipo === 'bencao' || efeito.tipo === 'maldicao',
      `${efeito.id} com tipo inválido`
    );
  }
});

// ---------------------------------------------------------------------------
// sortearEfeitos — determinístico com random injetado (tarefa 4.5)
// ---------------------------------------------------------------------------
test('sortearEfeitos: random injetado é determinístico (0 → primeiro, 0.5 → meio, 0.99 → último)', () => {
  const primeiro = sortearEfeitos(() => 0);
  assert.equal(primeiro.bencao.id, 'forca');
  assert.equal(primeiro.maldicao.id, 'sacrificio');

  const meio = sortearEfeitos(() => 0.5);
  assert.equal(meio.bencao.id, 'escudoAbencaoado');
  assert.equal(meio.maldicao.id, 'escudoAmaldicoado');

  const ultimo = sortearEfeitos(() => 0.99);
  assert.equal(ultimo.bencao.id, 'sorte');
  assert.equal(ultimo.maldicao.id, 'maldicaoDoAzar');
});

test('sortearEfeitos: sempre exatamente 1 bênção + 1 maldição válidos (sequência injetada)', () => {
  const valores = [0, 0.1, 0.33, 0.5, 0.66, 0.9, 0.999];
  let i = 0;
  const random = () => valores[i++ % valores.length];
  for (let n = 0; n < 20; n++) {
    const efeitos = sortearEfeitos(random);
    assert.ok(efeitos.bencao, 'deve ter bênção');
    assert.ok(efeitos.maldicao, 'deve ter maldição');
    assert.equal(efeitos.bencao.tipo, 'bencao', 'campo benção deve ser bênção');
    assert.equal(efeitos.maldicao.tipo, 'maldicao', 'campo maldição deve ser maldição');
    assert.ok(EFEITOS.some((efeito) => efeito.id === efeitos.bencao.id));
    assert.ok(EFEITOS.some((efeito) => efeito.id === efeitos.maldicao.id));
    assert.notEqual(efeitos.bencao.id, undefined);
    assert.notEqual(efeitos.maldicao.id, undefined);
  }
  assert.equal(i, 40, 'random deve ser chamado 2× por sorteio (20 sorteios)');
});

test('sortearEfeitos: random fora de [0, 1) ou não-função lança Error', () => {
  for (const invalido of [1, 1.5, -0.1, NaN, Infinity, 'x', null, undefined]) {
    assert.throws(
      () => sortearEfeitos(() => invalido),
      (erro) => erro instanceof Error,
      `random()=${JSON.stringify(invalido)} deveria lançar Error`
    );
  }
  assert.throws(
    () => sortearEfeitos('Math.random'),
    (erro) => erro instanceof Error
  );
});

// ---------------------------------------------------------------------------
// Os 6 efeitos — no resultado CORRETO (regras de ajuda.html)
// ---------------------------------------------------------------------------
test('Força: na vitória causa +1 de dano ao oponente (P1 e P2)', () => {
  assert.deepEqual(rodada('P1', { bencao: 'forca' }), { danoP1: 0, danoP2: 3 });
  assert.deepEqual(rodada('P2', {}, { bencao: 'forca' }), { danoP1: 3, danoP2: 0 });
});

test('Escudo abençoado: na derrota sofre -1 de dano (P1 e P2)', () => {
  // P2 venceu → P1 perde e reduz de 2 para 1
  assert.deepEqual(rodada('P2', { bencao: 'escudoAbencaoado' }), { danoP1: 1, danoP2: 0 });
  assert.deepEqual(rodada('P1', {}, { bencao: 'escudoAbencaoado' }), { danoP1: 0, danoP2: 1 });
});

test('Sorte: no empate causa 1 de dano ao oponente (P1 e P2)', () => {
  assert.deepEqual(rodada('EMPATE', { bencao: 'sorte' }), { danoP1: 0, danoP2: 1 });
  assert.deepEqual(rodada('EMPATE', {}, { bencao: 'sorte' }), { danoP1: 1, danoP2: 0 });
});

test('Sacrifício: na vitória causa +3 ao oponente e sofre -1 (limitado ao piso 0)', () => {
  // vencedor sofre 0 (base) − 1 → piso 0; perdedor recebe 2 + 3 = 5
  assert.deepEqual(rodada('P1', { maldicao: 'sacrificio' }), { danoP1: 0, danoP2: 5 });
  assert.deepEqual(rodada('P2', {}, { maldicao: 'sacrificio' }), { danoP1: 5, danoP2: 0 });
});

test('Escudo amaldiçoado: na derrota sofre +1 e causa 2 ao oponente', () => {
  // P1 perde: sofre 2+1 = 3; P2 (vencedor) recebe 0+2 = 2
  assert.deepEqual(rodada('P2', { maldicao: 'escudoAmaldicoado' }), { danoP1: 3, danoP2: 2 });
  assert.deepEqual(rodada('P1', {}, { maldicao: 'escudoAmaldicoado' }), { danoP1: 2, danoP2: 3 });
});

test('Maldição do azar: no empate causa 4 de dano ao oponente', () => {
  assert.deepEqual(rodada('EMPATE', { maldicao: 'maldicaoDoAzar' }), { danoP1: 0, danoP2: 4 });
  assert.deepEqual(rodada('EMPATE', {}, { maldicao: 'maldicaoDoAzar' }), { danoP1: 4, danoP2: 0 });
});

test('Maldição do azar: caso contrário (vitória ou derrota) sofre 2 de dano', () => {
  // vitória: vencedor P1 sofre 2 mesmo vencendo (perdedor sofre só o base 2)
  assert.deepEqual(rodada('P1', { maldicao: 'maldicaoDoAzar' }), { danoP1: 2, danoP2: 2 });
  // derrota: P1 perdedor sofre 2 (base) + 2 (azar) = 4
  assert.deepEqual(rodada('P2', { maldicao: 'maldicaoDoAzar' }), { danoP1: 4, danoP2: 0 });
  // o efeito vale para os dois lados
  assert.deepEqual(rodada('P1', {}, { maldicao: 'maldicaoDoAzar' }), { danoP1: 0, danoP2: 4 });
  assert.deepEqual(rodada('P2', {}, { maldicao: 'maldicaoDoAzar' }), { danoP1: 2, danoP2: 2 });
});

// ---------------------------------------------------------------------------
// Os 6 efeitos — nos resultados INCORRETOS (não podem agir)
// ---------------------------------------------------------------------------
test('Força NÃO age em derrota nem empate', () => {
  // P1 perdeu: 2 de dano normal, sem +1
  assert.deepEqual(rodada('P2', { bencao: 'forca' }), { danoP1: 2, danoP2: 0 });
  // P2 perdeu: idem
  assert.deepEqual(rodada('P1', {}, { bencao: 'forca' }), { danoP1: 0, danoP2: 2 });
  assert.deepEqual(rodada('EMPATE', { bencao: 'forca' }), { danoP1: 0, danoP2: 0 });
  assert.deepEqual(rodada('EMPATE', {}, { bencao: 'forca' }), { danoP1: 0, danoP2: 0 });
});

test('Escudo abençoado NÃO age em vitória nem empate (nunca vira cura)', () => {
  // venceu: dano sofrido continua 0 (nunca -1)
  assert.deepEqual(rodada('P1', { bencao: 'escudoAbencaoado' }), { danoP1: 0, danoP2: 2 });
  assert.deepEqual(rodada('P2', {}, { bencao: 'escudoAbencaoado' }), { danoP1: 2, danoP2: 0 });
  assert.deepEqual(rodada('EMPATE', { bencao: 'escudoAbencaoado' }), { danoP1: 0, danoP2: 0 });
});

test('Sorte NÃO age em vitória nem derrota', () => {
  assert.deepEqual(rodada('P1', { bencao: 'sorte' }), { danoP1: 0, danoP2: 2 });
  assert.deepEqual(rodada('P1', {}, { bencao: 'sorte' }), { danoP1: 0, danoP2: 2 });
  assert.deepEqual(rodada('P2', { bencao: 'sorte' }), { danoP1: 2, danoP2: 0 });
  assert.deepEqual(rodada('P2', {}, { bencao: 'sorte' }), { danoP1: 2, danoP2: 0 });
});

test('Sacrifício NÃO age em derrota nem empate', () => {
  // P1 perdeu: sem +3 para o oponente e sem -1 para si
  assert.deepEqual(rodada('P2', { maldicao: 'sacrificio' }), { danoP1: 2, danoP2: 0 });
  assert.deepEqual(rodada('P1', {}, { maldicao: 'sacrificio' }), { danoP1: 0, danoP2: 2 });
  assert.deepEqual(rodada('EMPATE', { maldicao: 'sacrificio' }), { danoP1: 0, danoP2: 0 });
});

test('Escudo amaldiçoado NÃO age em vitória nem empate', () => {
  // P1 venceu: não sofre +1 nem devolve 2
  assert.deepEqual(rodada('P1', { maldicao: 'escudoAmaldicoado' }), { danoP1: 0, danoP2: 2 });
  assert.deepEqual(rodada('P2', {}, { maldicao: 'escudoAmaldicoado' }), { danoP1: 2, danoP2: 0 });
  assert.deepEqual(rodada('EMPATE', { maldicao: 'escudoAmaldicoado' }), { danoP1: 0, danoP2: 0 });
});

// ---------------------------------------------------------------------------
// Combinações (tarefa 4.5): bênção + maldição do mesmo jogador e dos DOIS
// ---------------------------------------------------------------------------
test('Combinado: bênção + maldição no mesmo jogador na vitória (Força + Sacrifício)', () => {
  // P1 vence: 2 base + 1 Força + 3 Sacrifício = 6 ao P2; sofre 0 − 1 → piso 0
  assert.deepEqual(rodada('P1', { bencao: 'forca', maldicao: 'sacrificio' }), {
    danoP1: 0,
    danoP2: 6
  });
});

test('Combinado: bênção + maldição no mesmo jogador na derrota (Escudo + Escudo amaldiçoado)', () => {
  // P1 perde: sofre 2 + 1 (amaldiçoado) − 1 (abençoado) = 2; P2 recebe 0 + 2 = 2
  assert.deepEqual(rodada('P2', { bencao: 'escudoAbencaoado', maldicao: 'escudoAmaldicoado' }), {
    danoP1: 2,
    danoP2: 2
  });
});

test('Combinado: efeitos dos DOIS jogadores somam no empate (Sorte × Maldição do azar)', () => {
  // P1 Sorte causa 1 ao P2; P2 azar causa 4 ao P1
  assert.deepEqual(
    rodada('EMPATE', { bencao: 'sorte' }, { maldicao: 'maldicaoDoAzar' }),
    { danoP1: 4, danoP2: 1 }
  );
});

test('Combinado: efeitos dos DOIS jogadores somam na vitória (Força × Escudo amaldiçoado)', () => {
  // P1 vence com Força: 2 + 1 = 3 ao P2; P2 perde com Escudo amaldiçoado:
  // sofre +1 (total 4) e devolve 2 ao P1
  assert.deepEqual(
    rodada('P1', { bencao: 'forca' }, { maldicao: 'escudoAmaldicoado' }),
    { danoP1: 2, danoP2: 4 }
  );
});

test('Combinado: o -1 do Sacrifício reduz o +1 do escudo amaldiçoado do oponente', () => {
  // P1 vence com Sacrifício (sofre -1); P2 perde com Escudo amaldiçoado
  // (devolve 2 ao P1): P1 sofre max(0, 2 − 1) = 1; P2 sofre 2 + 3 + 1 = 6
  assert.deepEqual(
    rodada('P1', { maldicao: 'sacrificio' }, { maldicao: 'escudoAmaldicoado' }),
    { danoP1: 1, danoP2: 6 }
  );
});

// ---------------------------------------------------------------------------
// Validações e limites (tarefa 4.5)
// ---------------------------------------------------------------------------
test('validação: efeito desconhecido em campo lança Error', () => {
  const desconhecidos = [
    'inexistente',
    { id: 'inexistente', tipo: 'bencao', nome: 'X', descricao: 'X' },
    123,
    true,
    {}
  ];
  for (const invalido of desconhecidos) {
    assert.throws(
      () => rodada('P1', { bencao: invalido }),
      (erro) => erro instanceof Error && /desconhecido/i.test(erro.message),
      `bencao=${JSON.stringify(invalido)} deveria lançar Error`
    );
    assert.throws(
      () => rodada('P1', {}, { maldicao: invalido }),
      (erro) => erro instanceof Error,
      `maldicao=${JSON.stringify(invalido)} deveria lançar Error`
    );
  }
});

test('validação: campo presente com null/undefined lança Error (campo nulo)', () => {
  assert.throws(
    () => rodada('P1', { bencao: null }),
    (erro) => erro instanceof Error && /null\/undefined/.test(erro.message)
  );
  assert.throws(
    () => rodada('P1', { maldicao: null }),
    (erro) => erro instanceof Error
  );
  assert.throws(
    () => rodada('P1', { bencao: undefined }),
    (erro) => erro instanceof Error && /null\/undefined/.test(erro.message)
  );
  assert.throws(
    () => calcularDano('P1', { p1: null }),
    (erro) => erro instanceof Error
  );
});

test('validação: mais de 1 efeito no mesmo campo (lista) lança Error — limite 1+1', () => {
  assert.throws(
    () => rodada('P1', { bencao: ['forca', 'sorte'] }),
    (erro) => erro instanceof Error && /limite|no máximo/i.test(erro.message)
  );
  assert.throws(
    () => rodada('P1', { maldicao: ['sacrificio', 'sorte'] }),
    (erro) => erro instanceof Error
  );
  // a estrutura p1/p2 + bencao/maldicao limita naturalmente a 1 bênção e
  // 1 maldição por jogador; lista dentro do campo é rejeitada acima.
});

test('validação: tipo trocado (maldição no campo bênção e vice-versa) lança Error', () => {
  assert.throws(
    () => rodada('P1', { bencao: 'sacrificio' }),
    (erro) => erro instanceof Error && /bencao/.test(erro.message)
  );
  assert.throws(
    () => rodada('P1', { maldicao: 'forca' }),
    (erro) => erro instanceof Error && /maldicao/.test(erro.message)
  );
});

test('validação: jogador/campo desconhecido e efeitos malformados lançam Error', () => {
  assert.throws(() => rodada('P1', {}, { p3: { bencao: 'forca' } }), Error);
  assert.throws(() => calcularDano('P1', { p3: {} }), Error);
  assert.throws(() => rodada('P1', { foo: 'forca' }), Error);
  assert.throws(() => calcularDano('P1', null), Error);
  assert.throws(() => calcularDano('P1', 'forca'), Error);
  assert.throws(() => calcularDano('P1', ['forca']), Error);
  assert.throws(() => rodada('P1', 'forca'), Error); // p1 não-objeto
  assert.throws(() => rodada('P1', []), Error);
});

test('aceitação: id string equivale ao objeto do EFEITOS; campos podem ser parciais', () => {
  assert.deepEqual(rodada('P1', { bencao: 'forca' }), rodada('P1', { bencao: EFEITOS[0] }));
  assert.deepEqual(rodada('P1', { maldicao: 'sacrificio' }), rodada('P1', { maldicao: EFEITOS[3] }));
  // só p1 com efeitos, p2 vazio → permitido
  assert.deepEqual(rodada('P1', { bencao: 'forca' }, {}), { danoP1: 0, danoP2: 3 });
  assert.deepEqual(calcularDano('P1', { p1: { bencao: 'forca' } }), { danoP1: 0, danoP2: 3 });
});

test('compat Fase 3: sem efeitos ({} ou omitido) mantém o dano base 2/0', () => {
  assert.deepEqual(calcularDano('P1'), { danoP1: 0, danoP2: DANO_BASE });
  assert.deepEqual(calcularDano('P2'), { danoP1: DANO_BASE, danoP2: 0 });
  assert.deepEqual(calcularDano('EMPATE'), { danoP1: 0, danoP2: 0 });
  assert.deepEqual(calcularDano('P1', {}), { danoP1: 0, danoP2: 2 });
  assert.deepEqual(calcularDano('P2', {}), { danoP1: 2, danoP2: 0 });
  assert.deepEqual(calcularDano('EMPATE', {}), { danoP1: 0, danoP2: 0 });
  assert.deepEqual(calcularDano('P1', { p1: {}, p2: {} }), { danoP1: 0, danoP2: 2 });
});

// ---------------------------------------------------------------------------
// efeitosAtivos — quais efeitos agiram no resultado (UI da F4)
// ---------------------------------------------------------------------------
test('efeitosAtivos: lista apenas o que age para cada resultado', () => {
  // vitória de P1: Força age; do lado de P2 (perdedor) o Escudo abençoado age;
  // Escudo amaldiçoado (derrota do P1, que venceu) e Sacrifício (vitória do P2,
  // que perdeu) não agem
  const ativosVitoria = efeitosAtivos('P1', {
    p1: { bencao: 'forca', maldicao: 'escudoAmaldicoado' },
    p2: { bencao: 'escudoAbencaoado', maldicao: 'sacrificio' }
  });
  assert.deepEqual(ativosVitoria.p1.map((efeito) => efeito.id), ['forca']);
  assert.deepEqual(ativosVitoria.p2.map((efeito) => efeito.id), ['escudoAbencaoado']);

  // empate: Sorte e Maldição do azar age; escudos/sacritpício/força não
  const ativosEmpate = efeitosAtivos('EMPATE', {
    p1: { bencao: 'sorte', maldicao: 'maldicaoDoAzar' },
    p2: { bencao: 'escudoAbencaoado', maldicao: 'sacrificio' }
  });
  assert.deepEqual(ativosEmpate.p1.map((efeito) => efeito.id), ['sorte', 'maldicaoDoAzar']);
  assert.deepEqual(ativosEmpate.p2.map((efeito) => efeito.id), []);

  // derrota de P1: escudos amaldiçoado/abençoado do perdedor agem
  const ativosDerrota = efeitosAtivos('P2', {
    p1: { bencao: 'escudoAbencaoado', maldicao: 'escudoAmaldicoado' }
  });
  assert.deepEqual(ativosDerrota.p1.map((efeito) => efeito.id), [
    'escudoAbencaoado',
    'escudoAmaldicoado'
  ]);

  // sem efeitos → nada ativo
  const nenhum = efeitosAtivos('P1', {});
  assert.deepEqual(nenhum, { p1: [], p2: [] });
});

test('efeitosAtivos: aplica as mesmas validações de calcularDano (desconhecido → Error)', () => {
  assert.throws(() => efeitosAtivos('P1', { p1: { bencao: 'inexistente' } }), Error);
  assert.throws(() => efeitosAtivos('P1', { p1: { bencao: null } }), Error);
  assert.throws(() => efeitosAtivos('resultado-invalido', {}), Error);
  assert.throws(() => efeitosAtivos('P1', null), Error);
});

// ---------------------------------------------------------------------------
// Propriedade global: varredura de todos os resultados × todos os efeitos
// ---------------------------------------------------------------------------
test('varredura: dano sempre inteiro e ≥ 0 em todas as combinações (768)', () => {
  const bencoes = [null, ...EFEITOS.filter((efeito) => efeito.tipo === 'bencao')];
  const maldicoes = [null, ...EFEITOS.filter((efeito) => efeito.tipo === 'maldicao')];
  let combinacoes = 0;
  for (const resultado of ['P1', 'P2', 'EMPATE']) {
    for (const bencaoP1 of bencoes) {
      for (const maldicaoP1 of maldicoes) {
        for (const bencaoP2 of bencoes) {
          for (const maldicaoP2 of maldicoes) {
            const efeitos = {
              p1: {
                ...(bencaoP1 ? { bencao: bencaoP1 } : {}),
                ...(maldicaoP1 ? { maldicao: maldicaoP1 } : {})
              },
              p2: {
                ...(bencaoP2 ? { bencao: bencaoP2 } : {}),
                ...(maldicaoP2 ? { maldicao: maldicaoP2 } : {})
              }
            };
            const { danoP1, danoP2 } = calcularDano(resultado, efeitos);
            assert.ok(
              Number.isInteger(danoP1) && danoP1 >= 0,
              `danoP1 inválido (${danoP1}) em ${resultado} ${JSON.stringify(efeitos)}`
            );
            assert.ok(
              Number.isInteger(danoP2) && danoP2 >= 0,
              `danoP2 inválido (${danoP2}) em ${resultado} ${JSON.stringify(efeitos)}`
            );
            // efeitosAtivos devolve só efeitos conhecidos
            const ativos = efeitosAtivos(resultado, efeitos);
            for (const lista of [ativos.p1, ativos.p2]) {
              for (const efeito of lista) {
                assert.ok(EFEITOS.some((conhecido) => conhecido.id === efeito.id));
              }
            }
            combinacoes += 1;
          }
        }
      }
    }
  }
  assert.equal(combinacoes, 3 * 4 * 4 * 4 * 4); // 768
});

// ---------------------------------------------------------------------------
// Fase 5 (backlog 5.6): `efeitoAge` passou a ser DERIVADO de `deltasDoEfeito`
// (antes: 2 switches com as mesmas regras = 2 pontos de verdade). Este teste
// garante que as duas rotas concordam: o efeito aparece em efeitosAtivos IFF
// incluí-lo muda o dano em calcularDano — 6 efeitos × 3 resultados ×
// 2 jogadores, cada efeito no seu campo natural (a validação da F4 rejeita
// tipo trocado, então bênção só vai em `bencao` e maldição só em `maldicao`).
// ---------------------------------------------------------------------------
test('F5 consistência: efeitosAtivos lista o efeito IFF calcularDano muda o dano (36)', () => {
  let combinacoes = 0;
  for (const resultado of ['P1', 'P2', 'EMPATE']) {
    for (const efeito of EFEITOS) {
      for (const jogador of ['p1', 'p2']) {
        const campo = efeito.tipo; // campo natural: bênção em bencao, maldição em maldicao
        const com = { p1: {}, p2: {} };
        com[jogador][campo] = efeito;
        const sem = { p1: {}, p2: {} };
        const danoCom = calcularDano(resultado, com);
        const danoSem = calcularDano(resultado, sem);
        const mudaDano =
          danoCom.danoP1 !== danoSem.danoP1 || danoCom.danoP2 !== danoSem.danoP2;
        const listado = efeitosAtivos(resultado, com)[jogador].some(
          (atual) => atual.id === efeito.id
        );
        assert.equal(
          listado,
          mudaDano,
          `${efeito.id} em ${campo} de ${jogador} (${resultado}): ` +
            `listado=${listado}, mudaDano=${mudaDano} — rotas divergentes`
        );
        combinacoes += 1;
      }
    }
  }
  assert.equal(combinacoes, 3 * 6 * 2, '36 combinações verificadas');
});
