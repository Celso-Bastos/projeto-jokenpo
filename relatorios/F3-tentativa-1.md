# Fase 3 — Núcleo da partida · Tentativa 1

- **Status:** ⏳ AGUARDANDO_APROVACAO (Revisor → Crítico)
- **Data:** 2026-12-22
- **Repositório:** `projeto-jokenpo/` · branch `main` · HEAD `7bc56cd`
- **Executado por:** Implementador (sessão subagente)
- **Node:** `v26.13.1` · testes com `node:test` nativo — **nenhuma instalação, nenhum `package.json`**
  (`Get-ChildItem -Recurse -Filter package.json` → contagem **0**)

---

## 1. Pré-condições verificadas

- `PLANO.md` lido (seções "Fase 3", "Status das fases" e "Backlog") — Fase 3 constava PENDENTE;
  Fases 1 e 2 aprovadas (relatórios `F1-tentativa-1.md` e `F2-tentativa-1.md` presentes em `relatorios/`).
- Regras confirmadas em `DUELO_AJUDA/ajuda.html:40`: *"Cada jogador começa com 10 pontos de vida.
  A cada rodada, quando um jogador vence … o oponente perde 2 pontos de vida."* → **vitória = −2 PV, empate = 0**.
- `git status --porcelain` **antes** das edições desta fase:

```
 M "jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html"   ← Fase 2 (aprovada, protegida)
 M "jogo turno/jogo-de-turno/DUELO_GAME/duel.html"     ← Fase 2 (aprovada, protegida)
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.html"       ← Fase 2 (aprovada, protegida)
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"         ← Fase 1 (aprovada, protegida)
?? PLANO.md
?? relatorios/
```

- Premissa do prompt confirmada no código: `verificarJogadas()` usava 4 `alert`; `vidaJogador1/2`
  eram `<h4>` criados com `appendChild` dentro dos `<span>`; imagens mudavam por tecla e **não**
  resetavam entre rodadas.

## 2. Artefatos criados / alterados

| Arquivo | Ação | Escopo |
| --- | --- | --- |
| `DUELO_JKP/jogo-logica.mjs` | **CRIADO** | A — módulo ESM puro, zero DOM |
| `testes/jogo-logica.test.mjs` | **CRIADO** | C — testes `node:test` (15 casos) |
| `testes/fluxo-jogo.smoke.mjs` | **CRIADO** (extra, declarado) | evidência da verificação obrigatória 6 — smoke test de integração com stub de DOM, roda com `node` puro |
| `DUELO_JKP/JKP.js` | **ALTERADO** (acumula F1 + F3) | B — integração |
| `DUELO_JKP/JKP.html` | **ALTERADO** — 1 linha (`<script>` → `type="module"`) | B.1 — único ponto de HTML permitido |
| `relatorios/F3-tentativa-1.md` | **CRIADO** | este relatório |

**Não tocados:** `duel.js`, `script.js`, `ajuda.js`, `JKP.css`, `duel.css`, `ajuda.css`, `style.css`,
`index.html`, `teste.html`, ZIPs, `.vscode` (evidência no §5: `git diff --name-only -- "*.css"` → vazio;
diff dos HTMLs de F2 idêntico ao estado pré-F3). **Nenhum CSS novo foi criado.**

## 3. Decisões técnicas

### 3.1 Módulo ESM + `<script type="module">` (decisão registrada)

`JKP.js` passou a fazer `import { … } from './jogo-logica.mjs'`. Um `<script>` comum não aceita
`import` estático, então a tag virou `<script type="module" src="JKP.js">` — **exatamente o ponto
permitido pelo escopo**, única linha do HTML alterada nesta fase:

```diff
-  <script src="JKP.js"></script>
+  <script type="module" src="JKP.js"></script>
```

**Alternativa avaliada e descartada:** `import()` dinâmico dentro do script comum (não mexeria no
HTML), mas exigiria carregamento assíncrono + guarda de corrida em `verificarJogadas()` (jogadas
descartadas silenciosamente se o módulo ainda não chegou). A solução escolhida é síncrona,
determinística e com 1 linha de HTML — a menos invasiva que funciona.

**Consequências verificadas:**
- Módulo = *strict mode* por padrão. O único ponto sensível é `timerSet` (`JKP.js:186`,
  `timer = duracao, minutos, segundos`), que **já lançava `ReferenceError` antes desta fase**
  (evidência executada — ver §5.8: `sloppy: ReferenceError - minutos is not defined`), problema
  **explicitamente atribuído à Fase 5 (tarefa 5.1)** no plano. A linha foi mantida **byte a byte**
  (nenhuma correção de timer foi implementada fora do escopo) e o comportamento observável é o
  mesmo: erro na tecla `t`, sem regressão introduzida pela F3.
- Os listeners de `DOMContentLoaded` continuam funcionando: scripts `type="module"` são *deferred*
  e executam **antes** do evento disparar (validado em execução real pelo smoke test — §5.6).
- Escopo de módulo não vaza globais; nenhum outro script depende dos globals de `JKP.js`
  (`JKP.html` só carrega `JKP.js`).

### 3.2 Testes em `projeto-jokenpo/testes/` (escolha registrada)

Fora do diretório do jogo, para não misturar código de produção com testes. Import relativo com
espaço no caminho (`../jogo turno/...`) funciona nativamente no ESM do Node (provado pelo
`node --test` com 15/15). **Sem `package.json`, sem instalação.**

### 3.3 UI de feedback e fim de partida criada em runtime (sem HTML/CSS novos)

`#feedbackRodada` (`<p role="status">`) e o botão `#jogarNovamente` são criados via
`document.createElement` dentro do `#botaoVoltar` que já existe, com **estilos mínimos inline**
(`textAlign/fontWeight/minHeight/margin`; `display:none` → `inline-block`). Nenhuma regra foi
adicionada ao `JKP.css` (grep `h4` no CSS = 0; `#hpPlayer1/#hpPlayer2` já são barras verdes de
300×30 — o `textContent` novo renderiza o número centrado na barra).

### 3.4 Contrato do módulo puro (`jogo-logica.mjs`)

| Export | Comportamento |
| --- | --- |
| `DANO_BASE = 2` | constante da regra (−2 PV) |
| `JOGADAS_VALIDAS` | `['Tesoura','Papel','Pedra']` (congelado) |
| `determinarVencedor(j1, j2)` | `'P1' \| 'P2' \| 'EMPATE'`; jogada inválida/null → `throw new Error('Jogada inválida em …')` — nunca retorno silencioso |
| `calcularDano(resultado, efeitos = {})` | `{danoP1, danoP2}`; **`efeitos` reservado e ignorado de propósito** (Fase 4, tarefa 4.3) — `void efeitos` documentado; resultado fora de `P1/P2/EMPATE` → `Error` |
| `aplicarDano(vida, dano)` | `Math.max(0, vida - dano)` |
| `estaEncerrado(vida)` | `vida <= 0` |

Zero referências a DOM no módulo (grep `document|window|localStorage|alert|getElementById` → **0**).

### 3.5 Integração em `JKP.js`

- Removidos os 4 `alert`; `verificarJogadas()` agora: `determinarVencedor` → `calcularDano` →
  `aplicarDano` nas duas vidas → `atualizarHPs()` (**`textContent`** nos `#hpPlayer1/#hpPlayer2`;
  `createElement('h4')` + `appendChild` de vida **removidos**) → feedback visual da rodada com
  placar → **reset de jogadas E das imagens** (`resetarImagens()` devolve os `src` iniciais do HTML:
  P1 `papelreal.png`, P2 `tesourareal.png`) → `estaEncerrado` dispara `encerrarPartida()`.
- **Fim de partida:** `partidaEncerrada = true`, mensagem `FIM DE PARTIDA: … venceu! Placar final: …`,
  botão **"Jogar novamente"** aparece; `keydown` retorna cedo enquanto encerrada (teclado bloqueado).
- **Reinício sem reload:** `reiniciarPartida()` zera vidas (`VIDA_INICIAL = 10`), placar, jogadas,
  mapa de teclas, atualiza HPs, restaura imagens, limpa feedback e esconde o botão.
- **Botão "voltar"** mantido intacto (listener do 1º `DOMContentLoaded` não foi alterado).
- Código morto removido: `vidaJogador1/2` + os dois `appendChild(h4)` (grep → 0 ocorrências).

## 4. Escopo × evidências

| Item | Evidência |
| --- | --- |
| A. Módulo puro exportando as 4 funções + `DANO_BASE` | `jogo-logica.mjs` criado; importado por `JKP.js:3-9` e pelos testes; grep DOM = 0 (§5.4) |
| B.1 Import + tag `type="module"` | diff do HTML (§5.7); `node --check` exit 0 (§5.1) |
| B.2 `verificarJogadas` sem `alert`, HP via `textContent`, reset de jogadas+imagens | greps §5.4 + smoke test passos [3] e [7] (§5.6) |
| B.3 Fim de partida + "Jogar novamente" + "voltar" | smoke test passos [4], [5], [6], [8] |
| B.4 Código morto removido | grep `createElement('h4')\|vidaJogador` = 0 (§5.4) |
| C. Testes cobrindo tabela completa, dano, limites e erros | `node --test` 15/15 (§5.2) |
| 6. Fluxo fim→reinício e reset de imagens | smoke test dinâmico 8/8 (§5.6) + traço estático (§5.6) |

## 5. Verificações automáticas (saídas LITERAIS)

### 5.1 `node --check` → todos exit 0

```
### node --version
v26.13.1
### node --check
JKP.js -> exit=0
jogo-logica.mjs -> exit=0
jogo-logica.test.mjs -> exit=0
fluxo-jogo.smoke.mjs -> exit=0
### package.json existe?
0
```

(Node 26 detecta sintaxe ESM em `.js` automaticamente; nenhum `package.json` foi criado.)

### 5.2 `node --test "testes/jogo-logica.test.mjs"` → 15/15

```
✔ determinarVencedor: tabela completa — 3 vitórias de P1 (5.0135ms)
✔ determinarVencedor: tabela completa — 3 vitórias de P2 (0.5579ms)
✔ determinarVencedor: empates — pedra/papel/tesoura iguais (0.4088ms)
✔ determinarVencedor: jogada null/undefined/inválida lança Error (2.789ms)
✔ calcularDano: vitória de P1 → dano P1=0, dano P2=DANO_BASE (2.3202ms)
✔ calcularDano: vitória de P2 → dano P1=DANO_BASE, dano P2=0 (0.4867ms)
✔ calcularDano: empate → 0/0 (0.3932ms)
✔ calcularDano: DANO_BASE exportado vale 2 (regra da ajuda: -2 PV) (0.9043ms)
✔ calcularDano: parâmetro efeitos (reservado à Fase 4) é aceito sem alterar o dano (1.8821ms)
✔ calcularDano: resultado inválido lança Error (0.9446ms)
✔ aplicarDano: aplica dano normal sem mudar quem não sofre dano (0.3866ms)
✔ aplicarDano: a vida nunca fica negativa (caso limite 0) (0.2738ms)
✔ aplicarDano: dano 0 não muda a vida (2.312ms)
✔ estaEncerrado: 1 → aplicar dano → 0 encerra; 1 não encerra (0.3179ms)
✔ JOGADAS_VALIDAS: exatamente Tesoura, Papel e Pedra (congelado) (0.8724ms)
ℹ tests 15
ℹ suites 0
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 301.1942
exit=0
```

**Cobertura:** 3 vitórias P1 (tabela) + 3 vitórias P2 (tabela) + 3 empates; `calcularDano` nos
3 resultados + `DANO_BASE` + contrato de `efeitos`; `aplicarDano` normal/piso 0/dano 0;
`estaEncerrado` nos limites; jogadas `null/undefined/''/'papel'/'PEDRA'/'Pedraa'/0/123/{}` → `Error`
(nos **dois** argumentos); `calcularDano` com resultado inválido → `Error`.

### 5.3 Grep: nenhum `alert(` em `JKP.js`

```
### grep alert( em JKP.js (contagem)
0
```
(E grepe em **todos** os `.js` do projeto: nenhuma ocorrência de `alert(` em lugar nenhum.)

### 5.4 Grep: `appendChild(h4)` eliminado; `textContent` nos HPs

```
### grep createElement('h4') + vidaJogador em JKP.js (contagem)
0
### grep appendChild em JKP.js
96: areaBotoes.appendChild(botaoJogarNovamente);        ← só o botão "Jogar novamente" (não é h4)
### grep textContent nos HPs
47: vidaElemento1.textContent = String(vidaP1);
48: vidaElemento2.textContent = String(vidaP2);
### DOM no módulo puro (jogo-logica.mjs, deve ser 0)
0
```

Ocorrência residual de `h4` em `JKP.js`: **1**, e é o comentário da linha 37
(`// … sem <h4> injetado dentro do <span>`), não código.

### 5.5 `git status --porcelain` / `git diff --stat`

```
### git status --porcelain
 M "jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html"
 M "jogo turno/jogo-de-turno/DUELO_GAME/duel.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"
?? PLANO.md
?? "jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs"
?? relatorios/
?? testes/

### git diff --stat
 jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html |   2 -
 jogo turno/jogo-de-turno/DUELO_GAME/duel.html   |   7 -
 jogo turno/jogo-de-turno/DUELO_JKP/JKP.html     |  23 ++--
 jogo turno/jogo-de-turno/DUELO_JKP/JKP.js       | 168 +++++++++++++++++++-----
 4 files changed, 148 insertions(+), 52 deletions(-)
```

Conforme o esperado pelo prompt: `JKP.js` (acumula F1+F3), 3 HTML (diff das Fases 1/2 + a 1 linha
de script daqui), `PLANO.md`/`relatorios/` já untracked, e os **novos** arquivos
(`jogo-logica.mjs`, `testes/`, relatório F3) como untracked. `git diff --name-only -- "*.css"` →
**vazio** (nenhum CSS alterado). Nenhum commit/push foi feito.

### 5.6 Verificação do fluxo (obrigação 6) — smoke test dinâmico + traço estático

Traço estático (chamadas no código):

```
keydown(w/i…) → jogadaP1/P2 preenchidas → verificarJogadas()
  → determinarVencedor → calcularDano → aplicarDano → atualizarHPs() [textContent]
  → exibirFeedback() → reset jogadas + resetarImagens() → estaEncerrado? → encerrarPartida()
     → partidaEncerrada=true + mensagem + botão visível
     → keydown retorna cedo (teclado bloqueado)
     → click #jogarNovamente → reiniciarPartida() → vidas/placar/HPs/imagens/feedback/botão resetados
click #voltar → window.location.replace('../index.html')   (inalterado)
```

Validação em execução real — `node projeto-jokenpo/testes/fluxo-jogo.smoke.mjs`
(stub mínimo de DOM; carrega o `JKP.js` **real**, que importa o módulo real):

```
Alice
Bob
[1] carga OK - HP1/HP2 = 10 / 10 | filhos do span: 0
[2] DOMContentLoaded OK - listeners disparados: 2
[3] rodada 1 OK - HP2 = 8 | feedback: "Jogador 1 venceu a rodada (Tesoura derrota Papel)! Jogador 2 perdeu 2 PV. Placar: 1 × 0."
[4] fim de partida OK - "FIM DE PARTIDA: Jogador 1 venceu! Placar final: 5 × 0." | botao: inline-block
[5] teclado bloqueado OK apos fim
[6] Jogar novamente OK - HPs = 10 / 10
[7] pos-reinicio + empate OK - "Empate (Papel × Papel) — nenhum dano. Placar: 0 × 0."
[8] botao voltar OK - location.replace -> ../index.html

SMOKE TEST F3: 8/8 verificacoes PASSARAM
exit=0
```

Evidências específicas do item 6: **fim de partida → botão reinicia tudo** (passos [4]→[6]);
**imagens resetam após cada rodada** (passo [3]: após a rodada `img1`/`img2` voltam aos `src`
iniciais) e **reset completo no reinício** (passo [6]).

### 5.7 Diff do único ponto de HTML alterado (JKP.html)

O `git diff` completo do `JKP.html` contém os hunk das Fases 1/2 (aprovados, acumulados) e,
nesta fase, **apenas**:

```diff
-  <script src="JKP.js"></script>
+  <script type="module" src="JKP.js"></script>
```

(`ajuda.html` e `duel.html` permanecem com o diff exato da Fase 2 — não foram editados aqui.)

### 5.8 Consequência do `timerSet` (linha mantida — Fase 5)

Evidência de que o bug é **pré-existente** (e não introduzido pelo strict mode do módulo):

```
node -e "try { timer = 3, minutos, segundos } catch (e) { console.log('sloppy:', e.constructor.name, '-', e.message) }"
sloppy: ReferenceError - minutos is not defined
node -e "'use strict'; try { timer = 3, minutos, segundos } catch (e) { console.log('strict:', e.constructor.name, '-', e.message) }"
strict: ReferenceError - timer is not defined
```

Nos dois modos o resultado é `ReferenceError` na tecla `t`, sem timer iniciado — mesma
observação antes/depois. Linha **não** alterada (correção = Fase 5.1, fora do escopo).

### 5.9 Serviço HTTP do `.mjs` (evidência de conteúdo)

```
HTTP 200 | Content-Type: text/javascript | bytes: 3251   (python -m http.server servindo DUELO_JKP/jogo-logica.mjs)
```

## 6. Limitações conhecidas (ficam para fases futuras)

1. **`file://` + módulos:** navegadores Chrome/Edge bloqueiam `type="module"` via `file://`
   (CORS). O jogo precisa ser aberto por **servidor HTTP local** (Live Server / `python -m http.server`).
   Isso deve ser documentado no README da **Fase 6** (o plano já prevê "duplo clique **ou** Live Server" —
   com módulo, o duplo clique deixa de ser suporte garantido). Nenhuma alternativa sem HTML/JS
   reescrito; registrado aqui e proposto para F6/F7.
2. **Tecla `t` / `timerSet`** continua quebrado (`ReferenceError`) — **Fase 5.1** (linha intacta, §5.8).
3. **Teclas presas entre rodadas:** se o jogador mantém uma tecla pressionada, o `keydown` seguinte
   reusa a escolha antiga (mapeamento por estado, sem `preventDefault`/anti-auto-repeat) —
   pré-existente, **Fase 5.2**.
4. **Bênçãos/maldições:** não implementadas; `calcularDano(resultado, efeitos = {})` só reserva o
   parâmetro — **Fase 4** (4.1–4.5). UI de efeitos (`buffsDebuffs`/`habilidades`) segue vazia — F4.
5. **Estilo do feedback/botão:** usados estilos inline mínimos; polimento visual/posicionamento,
   contraste e responsividade do novo `<p>`/botão → **Fase 7** (nenhuma regra nova em `JKP.css`).
6. **Placar:** contador de rodadas exibido apenas na linha de feedback (não há elemento de placar
   no HTML, que não pode ser alterado) — se quiser placar permanente, incluir em **F7**.
7. **Sem navegador headless disponível** no ambiente: a validação em navegador real é o teste
   manual abaixo (o smoke test cobre a lógica de integração com DOM stub).
8. `jogo-logica.mjs` servido por servidores estáticos muito antigos poderia vir com MIME errado —
   verificado OK com `python -m http.server` (§5.9); o README da F6 documentará como rodar.

## 7. Teste manual (para Revisor/Crítico) — passos, entradas e resultado esperado

**Preparação:** servir a pasta `jogo turno/jogo-de-turno/` por HTTP (Live Server ou
`python -m http.server`) e abrir `DUELO_JKP/JKP.html` com o console aberto.

| # | Passo | Entrada | Resultado esperado |
| --- | --- | --- | --- |
| 1 | Abrir `JKP.html` | — | Console **sem erros**; HPs mostram `10` e `10` como **texto simples** dentro dos `<span>` (sem `<h4>` no DevTools); botões "voltar" e "Jogar novamente" oculto este último |
| 2 | P1 pressiona **W** (tesoura) | tecla `w` | imagem do P1 vira tesoura |
| 3 | P2 pressiona **J** (papel) | tecla `j` | rodada resolve: feedback `Jogador 1 venceu a rodada (Tesoura derrota Papel)! Jogador 2 perdeu 2 PV. Placar: 1 × 0.`; **HP2 = 8**, HP1 = 10; **imagens voltam ao inicial**; nenhum `alert` |
| 4 | Empate: P1 **A** × P2 **J** | teclas | `Empate (Papel × Papel) — nenhum dano…`; HPs inalterados |
| 5 | Repetir vitória de P1 até 5× | W/J ×5 | HP2: 8→6→4→2→**0**; na 5ª rodada: `FIM DE PARTIDA: Jogador 1 venceu! Placar final: 5 × 0.` e botão **"Jogar novamente"** visível; teclas **não** respondem mais |
| 6 | Clicar em **"Jogar novamente"** | mouse | HPs voltam a `10/10` **sem recarregar a página**, imagens iniciais, feedback limpo, botão some, placar zerado; dá para jogar nova partida (verificar com uma rodada) |
| 7 | Clicar em **"voltar"** | mouse | navega para `../index.html` (funcional) |
| 8 | Regressão F2 | abrir `duel.html`, `ajuda.html`, `index.html` | 0 erros de console; comportamento idêntico ao aprovado na F2 (nenhum desses arquivos foi tocado) |

## 8. Próxima ação

Encaminhar este relatório ao **Revisor** da Fase 3 (gate: APROVADO_PARA_REVISAO → Revisão →
Crítico). A Fase 4 só começa após aprovação. **Nenhum commit/push/instalação foi feito**
(exigem autorização específica — Fase 6).

**Condições das verificações automáticas da fase:** `node --check` 4/4 exit 0 · `node --test`
**15 pass / 0 fail** · `alert(` em `JKP.js` = 0 · `appendChild(h4)` = 0 e `textContent` nos HPs =
presente · `git status` restrito ao escopo · fluxo fim→reinício validado em execução (8/8).
→ **AGUARDANDO_APROVACAO**
