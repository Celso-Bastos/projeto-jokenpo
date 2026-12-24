# Fase 2 — HTML/CSS válido · Tentativa 1

- **Status:** ⏳ AGUARDANDO_APROVACAO (Revisor → Crítico)
- **Data:** 2026-12-21
- **Repositório:** `projeto-jokenpo/` · branch `main` · HEAD `7bc56cd`
- **Executado por:** Implementador (sessão subagente)
- **Escopo executado:** apenas HTML/CSS — nenhum arquivo `.js` foi alterado.

---

## 1. Pré-condições verificadas

- `PLANO.md` lido (seção "Fase 2" e tabela "Status das fases" — Fase 2 constava PENDENTE).
- `git status --porcelain` **antes** das edições:

```
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"     ← Fase 1 (aprovada, escopo protegido)
?? PLANO.md
?? relatorios/
```

- Premissa corrigida do prompt confirmada: as classes `.escondido` (`duel.css:105-107`,
  `display:none`) e `.aparecendo` (`duel.css:109-112`, `opacity:1; transform:translateY(0)`)
  **já existiam** e são usadas por `duel.js:12-13`. A tarefa 2.5 do plano está desatualizada
  (afirma que só existia `.hidden` no `<style>` inline) — verificado e **nenhuma criação de
  CSS foi necessária**.
- `ajuda.js` confirmado com **0 bytes** (`(Get-Item ...).Length` → `0`).

## 2. Artefatos alterados

| Arquivo | Alteração | Tarefa |
| --- | --- | --- |
| `DUELO_GAME/duel.html` | Removidas 2 `</div>` órfãs (linhas antigas 53–54) + linhas em branco residuais; arquivo agora fecha `pagina1 → tela → telaPrincipal` corretamente | 2.1 |
| `DUELO_JKP/JKP.html` | 8 atributos `class` duplicados unificados (`class="item nomeJogador"`, `class="item imagemDinamica"`, `class="item buffsDebuffs"`, `class="item habilidades"`) — antes o navegador descartava a 2ª classe | 2.2 |
| `DUELO_JKP/JKP.html:46` | `id="habilidadesJogador2"` (duplicado) do Jogador 1 → `id="habilidadesJogador1"` | 2.3 |
| `DUELO_JKP/JKP.html:35,58` | `<div id="hpPlayerX"></div>` dentro de `<h3>` → `<span id="hpPlayerX"></span>` (ids **mantidos**; `<div>` é permitido só em conteúdo de fluxo, não em `<h3>`) | 2.4 |
| `DUELO_JKP/JKP.html:44,63` | `</img>` removido (tag void; fechamento explícito é erro de validação) | 2.4 |
| `DUELO_AJUDA/ajuda.html:43` | `</p>` órfão removido (não havia `<p>` de abertura) | 2.4 |
| `DUELO_AJUDA/ajuda.html:63` | Tag `<script src="ajuda.js">` removida; **arquivo `ajuda.js` intacto** (0 bytes, tratado na Fase 6) | 2.6 |
| `DUELO_GAME/duel.css` | **NÃO alterado** — `.escondido`/`.aparecendo` já existiam e são coerentes com `duel.js`/`duel.html` | 2.5 (verificado, sem correção) |
| `DUELO_JKP/JKP.html` (linha 81 **antes** da remoção) | **Defeito adicional encontrado na verificação:** 1 `</div>` extra pré-existente (11 aberturas vs 12 fechamentos) — tag órfã removida | extra (mesma classe do 2.1, exigido pelo critério de balanceamento) |

Arquivos **não** tocados: `JKP.js`, `duel.js`, `script.js`, `ajuda.js`, `style.css`,
`duel.css`, `JKP.css`, `ajuda.css`, `.vscode`, ZIPs, `index.html`, `teste.html`.

## 3. Evidência do grep de ids/classes referenciados no JS

Comando: grep de `getElementById|querySelector|getElementsByClassName|querySelectorAll`
em todos os `*.js` do projeto.

```
duel.js:  classes 'textoDigitado', '.efeitoAparecimento' (querySelectorAll),
          'textoDigitadoAbaixo'; ids jogador01, jogador02, botaop
          + classList.remove('escondido') / classList.add('aparecendo')  (linhas 12-13)
script.js: ids butao, butao1  (em index.html, não editado)
JKP.js:   ids voltar, nomejogador1, nomejogador2, hpPlayer1, hpPlayer2,
          imagemDinamica1, imagemDinamica2, blocoContagem
JKP.js:   grep 'habilidades|classList|class=|querySelector|getElementsBy' → NENHUMA
          ocorrência (evidência de que renomear habilidadesJogador2→1 no P1 é seguro)
```

Resultado da checagem automática id → HTML (após as edições):

```
script.js -> butao/butao1            : OK (1 ocorrência cada)
JKP.js   -> voltar, nomejogador1/2, hpPlayer1/2, imagemDinamica1/2, blocoContagem : OK (1 cada)
duel.js  -> jogador01, jogador02, botaop : OK (1 cada)
duel.js  -> .textoDigitado, .textoDigitadoAbaixo, .efeitoAparecimento, .escondido em duel.html : OK
duel.js  -> .escondido, .aparecendo em duel.css : OK
duel.js  -> .aparecendo em duel.html : AUSENTE — ESPERADO: classe é adicionada em runtime
          pelo JS (linha 13); nenhum elemento precisa "nascer" com ela.
```

Nenhum id ou classe referenciado por JS foi perdido ou renomeado.

## 4. Traço estrutural / verificações automáticas

Verificação determinística (script PowerShell inline: parser de tags com pilha, ignorando
elementos void `meta/link/br/input/img/hr`; checagem de ids duplicados e de atributos
`class` repetidos na mesma tag):

```
=== duel.html ===   tags: BALANCEADO (pilha vazia) | 4 ids únicos | nenhum class duplicado | 0 </img>
=== JKP.html ===    tags: BALANCEADO (pilha vazia) | 14 ids únicos | nenhum class duplicado | 0 </img>
=== ajuda.html ===  tags: BALANCEADO (pilha vazia) | 0 ids | nenhum class duplicado | 0 </p>
=== index.html ===  tags: BALANCEADO (pilha vazia) | 2 ids únicos   (não editado)
```

Contagens em `JKP.html` (fechamento por par): `<p>` 2/2 · `<h3>` 3/3 · `<section>` 4/4 ·
`<div>` 11/11 (após remover a órfã da linha 81).

Contagem de ids por arquivo (JKP.html): `hp1, hpPlayer1, nomejogador1, imagemDinamica1,
habilidadesJogador1, blocoContagem, contagem, blocoElementosFora, hpPlayer2, nomejogador2,
imagemDinamica2, habilidadesJogador2, botaoVoltar, voltar` — 14 únicos, sem duplicatas
(antes havia `habilidadesJogador2` ×2).

`git status --porcelain` **após** as edições:

```
 M "jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html"
 M "jogo turno/jogo-de-turno/DUELO_GAME/duel.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"        ← só da Fase 1 (inalterado nesta fase)
?? PLANO.md
?? relatorios/
```

`git diff --stat`: 4 arquivos (3 HTML desta fase + `JKP.js` da Fase 1).
`git diff -- JKP.js` exibe apenas as mudanças da Fase 1 (`verificarJogadas()`,
`jogadap2`→`jogadaP2`, zerar jogadas, remoção do alert de dano) — confirmado que **eu não
o toquei**. `duel.css`/`JKP.css`/`ajuda.css`/`style.css` não aparecem no status.

## 5. Coerência das classes de aparição (item 6 do escopo)

| Verificação | Resultado |
| --- | --- |
| `.escondido` existe em `duel.css:105` (`display:none`) | ✅ |
| `.aparecendo` existe em `duel.css:109` (`opacity:1; transform:translateY(0)`) | ✅ |
| Elementos nascem com a classe que o JS espera? Forms das linhas 23/31 têm `efeitoAparecimento escondido`; `duel.js` consulta `.efeitoAparecimento` e remove `escondido` após 5 s | ✅ coerente |
| `.aparecendo` no HTML | Não precisa existir — adicionada em runtime (ver §3) |
| Incoerências reais? | Nenhuma → **nenhuma alteração** em `duel.css`/`duel.html` além das tarefas 2.1 |

Observação: o bloco `<style>` inline com `.hidden` (`duel.html:8-12`) é classe não usada
em lugar nenhum — **mantida** (limpeza é higiene, Fase 6/7; fora do escopo exato da F2).

## 6. Limitações conhecidas (ficam para fases futuras)

1. **Sem validador W3C instalado** — a verificação de validade foi manual/estrutural
   documentada acima (critério do plano permite "verificação manual documentada").
2. `<li>` dentro de `<a>` no `<nav>` (JKP.html/ajuda.html) — marcado sem `ul` pai: inválido
   no DTD estrito, pré-existente, fora do escopo desta fase (Fase 7 — polimento).
3. `<title>replit</title>` em JKP.html — Fase 7 (7.1).
4. `ajuda.js` (0 bytes) continua no disco — só saiu do HTML; remoção = Fase 6 (com autorização).
5. `.hidden` inline não utilizado em `duel.html` — higiene, Fase 6/7.
6. `teste.html` vazio e ZIPs — Fase 6.
7. Comportamento visual pós-correção de classes duplicadas: `.nomeJogador`, `.imagemDinamica`,
   `.buffsDebuffs`, `.habilidades` **não têm regra em nenhum CSS** (grep confirmou só `.item`),
   portanto unificar as classes não muda o layout — apenas passa a entregar as duas classes
   ao DOM, como o HTML sempre pretendeu.

## 7. Teste manual (para o Revisor/Crítico)

Nenhum teste automatizado de HTML se aplica (sem build/instalação). Abrir no navegador
(pode ser duplo clique nos arquivos):

1. **`DUELO_GAME/duel.html`** — Console **sem erros**. Texto superior é digitado; após ~5 s
   os 2 inputs "Jogador 1/2" e o botão "Pronto" aparecem (fade-in via `.aparecendo`);
   digitar nomes e clicar "Pronto" navega para `JKP.html` com os nomes no localStorage.
2. **`DUELO_JKP/JKP.html`** — Console sem erros de parse; 2 blocos de vida com barras
   verdes (`#hpPlayer1/#hpPlayer2`), nomes de jogador, imagens pedra/papel/tesoura
   visíveis, botão "voltar" presente; sem duplicação de `id` (verificar no DevTools →
   Elements → `document.querySelectorAll('#habilidadesJogador2').length === 1`).
3. **`DUELO_AJUDA/ajuda.html`** — carrega sem 404 de script; texto de bênçãos/maldições
   inteiro visível (o `</p>` órfão não truncava mais nada, mas a página deve continuar
   idêntica visualmente).
4. **`index.html`** — inalterado; botões INICIAR/AJUDA funcionam (regressão).

**Resultado esperado de todos:** 0 erros de console, layout idêntico ao anterior (nenhuma
mudança visual intencional além da correção de markup).

## 8. Próxima ação

Encaminhar este relatório ao **Revisor** da Fase 2 (gate: APROVADO_PARA_REVISAO →
Revisão → Crítico). A Fase 3 só começa após aprovação. Nenhum commit/push foi feito
(exigem autorização específica — Fase 6).

## 9. Anexo: saídas literais de git (executadas pelo Coordenador, para reprodutibilidade)

`git -C projeto-jokenpo status --porcelain`:

```
 M "jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html"
 M "jogo turno/jogo-de-turno/DUELO_GAME/duel.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"
?? PLANO.md
?? relatorios/
```

`git -C projeto-jokenpo diff --stat`:

```
 jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html |  2 --
 jogo turno/jogo-de-turno/DUELO_GAME/duel.html   |  7 ------
 jogo turno/jogo-de-turno/DUELO_JKP/JKP.html     | 21 ++++++++---------
 jogo turno/jogo-de-turno/DUELO_JKP/JKP.js       | 31 +++++++++++++++----------
 4 files changed, 29 insertions(+), 32 deletions(-)
```

- `git diff -- "…/DUELO_GAME/duel.css"` → **saída vazia** (CSS intacto).
- `git diff --name-only -- "*.js"` → somente `DUELO_JKP/JKP.js` (31 linhas = 19+/12−,
  idêntico ao total da Fase 1 — nenhuma marca da Fase 2).
- Contagens do `JKP.html`: **10+/11−** dentro das 21 linhas (8 unificações de `class`,
  2 linhas de `<h3>`→`<span>`, 1 remoção pura da `</div>` órfã — várias tarefas na mesma linha).
- `duel.html`: 7 remoções / 0 inserções = `</div>` órfãs + **linhas em branco residuais**.

**Pareceres da fase:** Revisor APROVADO (crítico de processo resolvido com as saídas
acima) e Crítico APROVADO — 0 achados críticos, 0 correções utilizadas.
