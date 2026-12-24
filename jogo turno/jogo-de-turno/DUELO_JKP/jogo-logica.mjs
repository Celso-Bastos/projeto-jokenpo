// jogo-logica.mjs — lógica pura da partida de JOKENPO (THE DUEL).
// Módulo ESM sem NENHUMA dependência de DOM: testável com `node` puro.
// Regras (conforme ajuda.html): cada jogador começa com 10 PV;
// vitória causa -2 PV ao oponente; empate causa 0 dano.
// Fase 4: bênçãos e maldições (regras EXATAS de ajuda.html) aplicadas em
// calcularDano() via parâmetro `efeitos`; sorteio fora das funções puras.

// Dano causado por vitória (constante exportada para a UI e para os testes).
export const DANO_BASE = 2;

// Jogadas aceitas pelo jogo (mapeadas pelas teclas W/A/D e I/J/L em JKP.js).
export const JOGADAS_VALIDAS = Object.freeze(['Tesoura', 'Papel', 'Pedra']);

// ---------------------------------------------------------------------------
// Fase 4 — os 6 efeitos como DADOS (texto idêntico às regras de ajuda.html)
// ---------------------------------------------------------------------------

/** Lista congelada dos 6 efeitos: 3 bênçãos + 3 maldições. */
export const EFEITOS = Object.freeze([
  Object.freeze({
    id: 'forca',
    tipo: 'bencao',
    nome: 'Força',
    descricao: 'Se vencer, causa +1 de dano ao oponente.'
  }),
  Object.freeze({
    id: 'escudoAbencaoado',
    tipo: 'bencao',
    nome: 'Escudo abençoado',
    descricao: 'Se perder, sofre -1 de dano do oponente.'
  }),
  Object.freeze({
    id: 'sorte',
    tipo: 'bencao',
    nome: 'Sorte',
    descricao: 'Se empatar, causa 1 de dano ao oponente.'
  }),
  Object.freeze({
    id: 'sacrificio',
    tipo: 'maldicao',
    nome: 'Sacrifício',
    descricao: 'Se vencer, causa +3 de dano ao oponente e sofre -1 de dano.'
  }),
  Object.freeze({
    id: 'escudoAmaldicoado',
    tipo: 'maldicao',
    nome: 'Escudo amaldiçoado',
    descricao: 'Se perder, sofre +1 de dano do oponente e causa 2 de dano ao oponente.'
  }),
  Object.freeze({
    id: 'maldicaoDoAzar',
    tipo: 'maldicao',
    nome: 'Maldição do azar',
    descricao: 'Se empatar, causa 4 de dano ao oponente; caso contrário, sofre 2 de dano.'
  })
]);

const BENCOES = Object.freeze(EFEITOS.filter((efeito) => efeito.tipo === 'bencao'));
const MALDICOES = Object.freeze(EFEITOS.filter((efeito) => efeito.tipo === 'maldicao'));
const EFEITO_POR_ID = new Map(EFEITOS.map((efeito) => [efeito.id, efeito]));
const CAMPOS_JOGADOR = Object.freeze(['bencao', 'maldicao']);
const NENHUM_AJUSTE = Object.freeze({ causa: 0, sofre: 0 });

/**
 * Lança Error se a jogada não for uma das jogadas válidas.
 * Não retorna silenciosamente: entrada inválida é erro de programação.
 */
function validarJogada(jogada, nomeParametro) {
  if (typeof jogada !== 'string' || !JOGADAS_VALIDAS.includes(jogada)) {
    throw new Error(
      `Jogada inválida em ${nomeParametro}: ${JSON.stringify(jogada)}. ` +
        `Esperado uma das: ${JOGADAS_VALIDAS.join(', ')}.`
    );
  }
}

/**
 * Regra do jokenpô.
 * @param {'Tesoura'|'Papel'|'Pedra'} jogadaP1
 * @param {'Tesoura'|'Papel'|'Pedra'} jogadaP2
 * @returns {'P1'|'P2'|'EMPATE'}
 * @throws {Error} se qualquer jogada for inválida/null/undefined.
 */
export function determinarVencedor(jogadaP1, jogadaP2) {
  validarJogada(jogadaP1, 'jogadaP1');
  validarJogada(jogadaP2, 'jogadaP2');

  if (jogadaP1 === jogadaP2) {
    return 'EMPATE';
  }

  const venceP1 =
    (jogadaP1 === 'Tesoura' && jogadaP2 === 'Papel') ||
    (jogadaP1 === 'Papel' && jogadaP2 === 'Pedra') ||
    (jogadaP1 === 'Pedra' && jogadaP2 === 'Tesoura');

  return venceP1 ? 'P1' : 'P2';
}

/**
 * Lança Error se o resultado não for 'P1' | 'P2' | 'EMPATE'.
 */
function validarResultado(resultado) {
  if (resultado !== 'P1' && resultado !== 'P2' && resultado !== 'EMPATE') {
    throw new Error(
      `Resultado inválido: ${JSON.stringify(resultado)}. ` +
        `Esperado: P1, P2 ou EMPATE.`
    );
  }
}

/**
 * Desfecho do jogador ('vitoria' | 'derrota' | 'empate') dado o resultado da rodada.
 * @param {'P1'|'P2'|'EMPATE'} resultado
 * @param {'p1'|'p2'} jogador
 */
function resultadoDoJogador(resultado, jogador) {
  if (resultado === 'EMPATE') {
    return 'empate';
  }
  const venceu =
    (resultado === 'P1' && jogador === 'p1') ||
    (resultado === 'P2' && jogador === 'p2');
  return venceu ? 'vitoria' : 'derrota';
}

/**
 * Valida UM campo (bencao|maldicao) de um jogador e devolve o efeito canônico.
 * Aceita o objeto de EFEITOS ou o id string. Qualquer coisa desconhecida,
 * nula, em lista (mais de 1 por campo) ou com tipo trocado → Error.
 */
function validarEfeitoNoCampo(valor, campo, rotulo) {
  if (valor === null || valor === undefined) {
    throw new Error(
      `${rotulo}: campo '${campo}' presente sem efeito válido (null/undefined).`
    );
  }
  if (Array.isArray(valor)) {
    throw new Error(
      `${rotulo}: limite de no máximo 1 bênção e 1 maldição por jogador por ` +
        `rodada — '${campo}' deve conter UM efeito, não uma lista.`
    );
  }
  const id =
    typeof valor === 'string' ? valor : (typeof valor === 'object' ? valor.id : undefined);
  const conhecido = typeof id === 'string' ? EFEITO_POR_ID.get(id) : undefined;
  if (!conhecido) {
    throw new Error(
      `${rotulo}: efeito desconhecido em '${campo}': ${JSON.stringify(valor)}. ` +
        `Efeitos válidos: ${EFEITOS.map((efeito) => efeito.id).join(', ')}.`
    );
  }
  if (conhecido.tipo !== campo) {
    throw new Error(
      `${rotulo}: '${conhecido.nome}' é ${conhecido.tipo} e não pode ocupar o ` +
        `campo '${campo}' (limite: no máximo 1 bênção + 1 maldição por jogador).`
    );
  }
  return conhecido;
}

/**
 * Normaliza e valida o objeto `efeitos` de calcularDano/efeitosAtivos.
 * `{}` ou ausência → sem efeitos (comportamento base da Fase 3).
 * @throws {Error} entrada desconhecida, nula ou acima do limite 1+1.
 */
function normalizarEfeitos(efeitos) {
  const normal = { p1: {}, p2: {} };
  if (efeitos === undefined) {
    return normal;
  }
  if (efeitos === null || typeof efeitos !== 'object' || Array.isArray(efeitos)) {
    throw new Error(
      `efeitos inválido: ${JSON.stringify(efeitos)}. Esperado objeto ` +
        `{ p1: { bencao, maldicao }, p2: { bencao, maldicao } } ou {} sem efeitos.`
    );
  }
  for (const chave of Object.keys(efeitos)) {
    if (chave !== 'p1' && chave !== 'p2') {
      throw new Error(
        `Jogador desconhecido em efeitos: '${chave}'. Esperado: p1 ou p2.`
      );
    }
    const jogador = efeitos[chave];
    if (jogador === null || typeof jogador !== 'object' || Array.isArray(jogador)) {
      throw new Error(
        `efeitos.${chave} inválido: ${JSON.stringify(jogador)}. ` +
          `Esperado objeto { bencao, maldicao }.`
      );
    }
    for (const campo of Object.keys(jogador)) {
      if (!CAMPOS_JOGADOR.includes(campo)) {
        throw new Error(
          `Campo desconhecido em efeitos.${chave}: '${campo}'. ` +
            `Esperado: bencao e/ou maldicao (no máximo 1 de cada por rodada).`
        );
      }
      normal[chave][campo] = validarEfeitoNoCampo(
        jogador[campo],
        campo,
        `efeitos.${chave}`
      );
    }
  }
  return normal;
}

/**
 * Delta de um efeito quando ele age para o desfecho do jogador:
 * - `causa` soma ao dano que ELE causa ao oponente na mesma rodada;
 * - `sofre` soma ao dano que ELE sofre na mesma rodada (negativo reduz;
 *   o piso em 0 é aplicado em calcularDano — nunca vira cura).
 * Regras EXATAS de ajuda.html: efeitos de empate só valem em empate; os de
 * vitória/derrota só no resultado correspondente.
 */
function deltasDoEfeito(efeito, desfecho) {
  switch (efeito.id) {
    case 'forca':
      return desfecho === 'vitoria' ? { causa: 1, sofre: 0 } : NENHUM_AJUSTE;
    case 'escudoAbencaoado':
      return desfecho === 'derrota' ? { causa: 0, sofre: -1 } : NENHUM_AJUSTE;
    case 'sorte':
      return desfecho === 'empate' ? { causa: 1, sofre: 0 } : NENHUM_AJUSTE;
    case 'sacrificio':
      return desfecho === 'vitoria' ? { causa: 3, sofre: -1 } : NENHUM_AJUSTE;
    case 'escudoAmaldicoado':
      return desfecho === 'derrota' ? { causa: 2, sofre: 1 } : NENHUM_AJUSTE;
    case 'maldicaoDoAzar':
      // empate → causa 4; caso contrário (vitória ou derrota) → sofre 2
      return desfecho === 'empate' ? { causa: 4, sofre: 0 } : { causa: 0, sofre: 2 };
    default:
      throw new Error(`Efeito desconhecido em deltasDoEfeito: ${JSON.stringify(efeito)}.`);
  }
}

/**
 * O efeito produz algum efeito real para o desfecho do jogador?
 * F5 (backlog "2 pontos de verdade"): DERIVADO de deltasDoEfeito — a única
 * fonte das regras. Um delta não nulo é exatamente "o efeito age" (os deltas
 * de ação são sempre ≠ 0; NENHUM_AJUSTE é {0,0}).
 * @throws {Error} id desconhecido (propaga o mesmo erro de deltasDoEfeito;
 *   inalcançável via API pública — normalizarEfeitos barre antes)
 */
function efeitoAge(efeito, desfecho) {
  const { causa, sofre } = deltasDoEfeito(efeito, desfecho);
  return causa !== 0 || sofre !== 0;
}

/**
 * Sorteia os efeitos de UM jogador para a rodada: exatamente 1 bênção e
 * 1 maldição, escolhidos aleatoriamente entre os 6 efeitos.
 * A aleatoriedade fica SÓ aqui (fora das funções puras de dano) e aceita
 * injeção de `random` para testes determinísticos.
 * @param {() => number} [random] deve retornar número em [0, 1)
 * @returns {{ bencao: object, maldicao: object }} objetos canônicos de EFEITOS
 * @throws {Error} se `random` não for função ou retornar valor fora de [0, 1)
 */
export function sortearEfeitos(random = Math.random) {
  if (typeof random !== 'function') {
    throw new Error(
      `sortearEfeitos: 'random' deve ser função, recebido: ${typeof random}.`
    );
  }
  const escolher = (lista) => {
    const sorteado = random();
    if (
      typeof sorteado !== 'number' ||
      !Number.isFinite(sorteado) ||
      sorteado < 0 ||
      sorteado >= 1
    ) {
      throw new Error(
        `sortearEfeitos: random() deve retornar número em [0, 1), ` +
          `recebido: ${JSON.stringify(sorteado)}.`
      );
    }
    return lista[Math.floor(sorteado * lista.length)];
  };
  return { bencao: escolher(BENCOES), maldicao: escolher(MALDICOES) };
}

/**
 * Dano SOFRIDO por cada jogador em uma rodada, COM os efeitos aplicados.
 * - Base (sem efeitos): vitória de P1 → danoP1: 0, danoP2: DANO_BASE (2);
 *   vitória de P2 → simétrico; empate → 0 / 0.
 * - "causa X" soma ao dano que o jogador causa ao oponente na mesma rodada;
 * - "sofre X" soma ao dano que ele mesmo sofre (negativo reduz, piso em 0);
 * - efeitos de empate só valem em empate; de vitória/derrota só no resultado
 *   correspondente; efeitos dos DOIS jogadores somam na mesma rodada.
 *
 * @param {'P1'|'P2'|'EMPATE'} resultado retorno de determinarVencedor()
 * @param {object} [efeitos] `{ p1: { bencao, maldicao }, p2: { ... } }` —
 *   valores podem ser objeto de EFEITOS ou id string. `{}`/omitido mantém o
 *   comportamento base da Fase 3 (2 / 0).
 * @returns {{ danoP1: number, danoP2: number }} dano NUNCA negativo (piso 0
 *   aplicado aqui; o consumidor pode somar com segurança em aplicarDano)
 * @throws {Error} se resultado/efeitos forem inválidos (desconhecido, nulo,
 *   tipo trocado ou acima do limite de 1 bênção + 1 maldição por jogador)
 */
export function calcularDano(resultado, efeitos = {}) {
  validarResultado(resultado);
  const normal = normalizarEfeitos(efeitos);

  // Dano que cada jogador causa nesta rodada (base + efeitos "causa").
  let causadoP1 = 0;
  let causadoP2 = 0;
  if (resultado === 'P1') {
    causadoP1 = DANO_BASE;
  } else if (resultado === 'P2') {
    causadoP2 = DANO_BASE;
  }

  // Ajustes próprios de "sofre" de cada jogador (positivo soma, negativo reduz).
  let ajusteSofridoP1 = 0;
  let ajusteSofridoP2 = 0;

  for (const jogador of ['p1', 'p2']) {
    const desfecho = resultadoDoJogador(resultado, jogador);
    for (const campo of CAMPOS_JOGADOR) {
      const efeito = normal[jogador][campo];
      if (!efeito) {
        continue;
      }
      const { causa, sofre } = deltasDoEfeito(efeito, desfecho);
      if (jogador === 'p1') {
        causadoP1 += causa;
        ajusteSofridoP1 += sofre;
      } else {
        causadoP2 += causa;
        ajusteSofridoP2 += sofre;
      }
    }
  }

  // Dano sofrido = dano causado pelo oponente + ajustes próprios de "sofre",
  // com piso em 0: um "sofre -1" só reduz dano recebido, nunca cura.
  const danoP1 = Math.max(0, causadoP2 + ajusteSofridoP1);
  const danoP2 = Math.max(0, causadoP1 + ajusteSofridoP2);
  return { danoP1, danoP2 };
}

/**
 * Quais dos efeitos sorteados AGIRAM no resultado da rodada (para a UI).
 * Usa as mesmas regras de calcularDano (fonte única de verdade).
 * @param {'P1'|'P2'|'EMPATE'} resultado
 * @param {object} [efeitos] mesma forma/validações de calcularDano
 * @returns {{ p1: object[], p2: object[] }} efeitos ativos de cada jogador
 *   (ordem: bênção, depois maldição)
 * @throws {Error} mesmas validações de calcularDano
 */
export function efeitosAtivos(resultado, efeitos = {}) {
  validarResultado(resultado);
  const normal = normalizarEfeitos(efeitos);
  const ativos = { p1: [], p2: [] };
  for (const jogador of ['p1', 'p2']) {
    const desfecho = resultadoDoJogador(resultado, jogador);
    for (const campo of CAMPOS_JOGADOR) {
      const efeito = normal[jogador][campo];
      if (efeito && efeitoAge(efeito, desfecho)) {
        ativos[jogador].push(efeito);
      }
    }
  }
  return ativos;
}

/**
 * Aplica dano a uma vida, sem deixar o valor ficar negativo (piso em 0).
 * @param {number} vida
 * @param {number} dano
 * @returns {number} nova vida
 */
export function aplicarDano(vida, dano) {
  return Math.max(0, vida - dano);
}

/**
 * A partida terminou quando a vida chegou a 0 (ou menos, por segurança).
 * @param {number} vida
 * @returns {boolean}
 */
export function estaEncerrado(vida) {
  return vida <= 0;
}
