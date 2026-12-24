# Fase 4 — Bênçãos e maldições · Tentativa 1

**Situação: AGUARDANDO_APROVACAO** (verificações automáticas obrigatórias: 100% aprovadas)
**Executor:** Implementador · **Data:** 2026-12-22 · **Node:** v26.13.1 · **Repositório:** `projeto-jokenpo/` (branch `main`, sem commits nesta fase)

---

## 1. Escopo executado

Conforme `PLANO.md` (Fase 4, tarefas 4.1–4.5) e regras **exatas** de `DUELO_AJUDA/ajuda.html`:

- **A. `DUELO_JKP/jogo-logica.mjs`** — modelo dos 6 efeitos como dados, `sortearEfeitos(random)` com injeção de aleatoriedade, `calcularDano(resultado, efeitos)` com o 2º parâmetro **deixando de ser ignorado** (o `void efeitos` foi eliminado), validações estritas e novo `efeitosAtivos` para a UI.
- **B. `DUELO_JKP/JKP.js`** — sorteio novo a cada rodada (1 bênção + 1 maldição por jogador), passagem dos efeitos a `calcularDano`, exibição nos slots existentes e no feedback da rodada, limpeza no reinício.
- **C. Testes** — novo `testes/efeitos.test.mjs` (31 verificações) + extensão do smoke (`fluxo-jogo.smoke.mjs`) mantendo as 8 verificações originais válidas.

**Não alterado:** HTML (nenhuma linha — slots `#habilidadesJogador1/2` já existiam), CSS (`JKP.css` intocado), `duel.js`, `script.js`, `ajuda.js`, `ajuda.html`, `duel.html`, demais HTML da F2, arquivo de testes original `jogo-logica.test.mjs`, nenhum commit/push/instalação/`package.json`.

---

## 2. Interpretação das regras da ajuda (item a item — obrigatória)

Texto-fonte: `DUELO_AJUDA/ajuda.html` linhas 42–53.

| # | Regra da ajuda | Implementação (fonte única: `deltasDoEfeito`) |
| --- | --- | --- |
| 1 | **Limite:** "no máximo uma bênção e uma maldição por rodada"; efeitos "aleatórios" | `sortearEfeitos()` devolve exatamente `{ bencao, maldicao }` por jogador; a forma `{p1:{bencao,maldicao}, p2:{...}}` limita a 1+1 por estrutura; lista dentro do campo → `Error`; sorteio **novo a cada rodada** em `verificarJogadas()`, fora das funções puras de dano. Ver §7 sobre a outra frase da ajuda (seleção por teclas). |
| 2 | **Força:** "caso vença … causará +1 de dano ao oponente" | desfecho `vitoria` → `causa +1` ao dano que ELE causa. Nos demais resultados: nenhum efeito. |
| 3 | **Escudo abençoado:** "caso perca … sofrerá -1 de dano" | desfecho `derrota` → `sofre -1` (reduz o dano recebido; piso 0; **nunca cura**). |
| 4 | **Sorte:** "caso empate … causará 1 de dano ao oponente" | desfecho `empate` → `causa 1` ao oponente. Só em empate. |
| 5 | **Sacrifício:** "caso vença … causará +3 … e sofrerá -1" | desfecho `vitoria` → `causa +3` e `sofre -1` (vencedor com 0 de dano base → piso 0). |
| 6 | **Escudo amaldiçoado:** "caso perca … sofrerá +1 … e causará 2 ao oponente" | desfecho `derrota` → `sofre +1` e `causa 2` (o oponente vencedor, que sofreria 0, passa a sofrer 2). |
| 7 | **Maldição do azar:** "caso empate … causará 4; **caso contrário**, sofrerá 2" | `empate` → `causa 4`; **`vitoria` OU `derrota`** → `sofre 2`. O "caso contrário" cobre os dois desfechos não-empate, inclusive vitória. |

**Interpretações transversais registradas:**

- **"causa X"** soma ao dano que o jogador causa ao **oponente** na mesma rodada; **"sofre X"** soma ao dano que **ele mesmo** sofre na mesma rodada.
- Efeitos de **empate só em empate**; de **vitória/derrota só no resultado correspondente** (`resultadoDoJogador` mapeia o desfecho de cada jogador: `P1` → P1 `vitoria`/P2 `derrota`, etc.).
- **"sofre −1" reduz** o dano recebido; **nunca vira cura**: o piso 0 é aplicado dentro de `calcularDano` (`Math.max(0, …)`), de modo que o consumidor (`aplicarDano`) sempre recebe dano ≥ 0.
- **Efeitos dos dois jogadores somam** na mesma rodada (ex.: ambos com efeito de empate → os dois recebem o dano do oponente).
- Valores **nunca alterados**: +1 / −1 / +3 / −1 / +1 / 2 / 4 / 2 e `DANO_BASE = 2`.

---

## 3. Artefatos

| Artefato | Ação |
| --- | --- |
| `jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs` | **modificado (aditivo)** — `EFEITOS`, `sortearEfeitos`, `efeitosAtivos`, `calcularDano` estendido, helpers privados; `void efeitos` removido |
| `jogo turno/jogo-de-turno/DUELO_JKP/JKP.js` | **modificado (aditivo)** — sorteio por rodada, dano com efeitos, slots e feedback |
| `testes/efeitos.test.mjs` | **criado** — 31 verificações da F4 |
| `testes/fluxo-jogo.smoke.mjs` | **modificado** — sorteio determinístico + verificações 3b/6/9 de efeitos; 8 originais preservadas |
| `relatorios/F4-tentativa-1.md` | **criado** (este relatório) |

Hashes SHA-256 (após a fase):

```
5723C0315E3D685D9DB4D5D5E61493B50DC6D946CA8874CFC781F1D94E2FFF84  DUELO_JKP/jogo-logica.mjs
3A33B82E1949B1DA8BE47DA6B2E12FC20AD36474B4B7270B3A499CF0D6C48CF0  DUELO_JKP/JKP.js
9B5A73896E916D6310FABB08BD01EDC7DA60F7C326D84202AE86C9BA2C82146F  testes/efeitos.test.mjs
0453BA4E200160C6B735953B555213BBE3864F9C099EF72CA02D1D66206E8A60  testes/fluxo-jogo.smoke.mjs
```

---

## 4. Decisões de API

1. **`EFEITOS`** (exportado, `Object.freeze`): lista congelada de 6 objetos `{ id, tipo: 'bencao'|'maldicao', nome, descricao }` — ids: `forca`, `escudoAbencaoado`, `sorte`, `sacrificio`, `escudoAmaldicoado`, `maldicaoDoAzar`. Ordens internas: bênçãos `[forca, escudoAbencaoado, sorte]`, maldições `[sacrificio, escudoAmaldicoado, maldicaoDoAzar]` (sorteio determinístico com `random` injetado: `0` → primeiro, `0.99` → último).
2. **`sortearEfeitos(random = Math.random)`** → `{ bencao, maldicao }` de UM jogador. Único ponto com aleatoriedade; valida que `random` é função e retorna número em `[0,1)` (fora disso → `Error`). As funções de dano continuam puras.
3. **`calcularDano(resultado, efeitos = {})`** — assinatura sugerida mantida: `efeitos = { p1: {bencao, maldicao}, p2: {...} }`. Valores aceitos: **objeto do `EFEITOS` ou id string** (canônico). `{}`/omitido = comportamento base da Fase 3 (2/0) — os 15 testes originais passam sem mudança.
   - **Validações → `Error`:** efeito desconhecido (id/objeto/número/etc.), campo presente com `null`/`undefined`, lista no campo (limite 1+1), tipo trocado (maldição no campo bênção e vice-versa), jogador além de `p1`/`p2`, campo além de `bencao`/`maldicao`, `efeitos` null/array/não-objeto, resultado inválido.
4. **Piso 0:** `calcularDano` **retorna dano final nunca negativo** (decisão registrada: o piso é aplicado no próprio cálculo, não só em `aplicarDano`) — o consumidor pode somar/aplicar sem risco de cura; "sofre −1" só reduz dano recebido.
5. **`efeitosAtivos(resultado, efeitos)`** (novo export): devolve `{ p1: [efeitos que agiram], p2: [...] }` para o feedback, usando o **mesmo** mapeamento de regras de `calcularDano` (fonte única de verdade, sem duplicar lógica no `JKP.js`).
6. **UI sem tocar em HTML/CSS:** `JKP.js` escreve via `textContent` nos `<section id="habilidadesJogador1/2">` já existentes (`"Força (bênção) + Sacrifício (maldição)"`) e acrescenta a linha `Efeitos que agiram — Jogador 1: … | Jogador 2: …` (ou `Nenhum efeito agiu nesta rodada.`) ao `#feedbackRodada` criado na F3, preservando as frases originais (`venceu a rodada`, `Empate`). Reinício limpa os slots. Nenhuma regra nova em `JKP.css`.
7. **Feedback com dano dinâmico:** os textos `perdeu ${DANO_BASE} PV` viraram `perdeu ${danoP2/danoP1} PV` (o dano varia com os efeitos); em empate, `nenhum dano` aparece só quando 0/0.

---

## 5. Comandos e saídas literais

### 5.1 `node --check` (sintaxe) → todos exit 0

```
node --check "projeto-jokenpo/jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"; echo "JKP.js EXIT=$LASTEXITCODE"
node --check "projeto-jokenpo/jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs"
node --check "projeto-jokenpo/testes/jogo-logica.test.mjs"
node --check "projeto-jokenpo/testes/efeitos.test.mjs"
node --check "projeto-jokenpo/testes/fluxo-jogo.smoke.mjs"
```

```
JKP.js EXIT=0
jogo-logica.mjs EXIT=0
jogo-logica.test.mjs EXIT=0
efeitos.test.mjs EXIT=0
fluxo-jogo.smoke.mjs EXIT=0
```

### 5.2 `node --test` → 15 originais + 31 novos = 46/46, 100% pass

Suíte original isolada (inalterada):

```
node --test projeto-jokenpo/testes/jogo-logica.test.mjs
...
ℹ tests 15
ℹ suites 0
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 143.0705
EXIT1=0
```

Suíte nova:

```
node --test projeto-jokenpo/testes/efeitos.test.mjs
...
✔ varredura: dano sempre inteiro e ≥ 0 em todas as combinações (768) (13.7413ms)
ℹ tests 31
ℹ suites 0
ℹ pass 31
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 174.7796
EXIT2=0
```

Juntas (15 + 31):

```
node --test "projeto-jokenpo/testes/jogo-logica.test.mjs" "projeto-jokenpo/testes/efeitos.test.mjs"
ℹ tests 46
ℹ suites 0
ℹ pass 46
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
EXIT=0
```

### 5.3 Smoke de integração → 8/8 originais + 1 nova F4, exit 0

```
node projeto-jokenpo/testes/fluxo-jogo.smoke.mjs
Alice
Bob
[1] carga OK - HP1/HP2 = 10 / 10 | filhos do span: 0
[2] DOMContentLoaded OK - listeners disparados: 2
[3] rodada 1 OK - HP2 = 8 | feedback: "Jogador 1 venceu a rodada (Tesoura derrota Papel)! Jogador 2 perdeu 2 PV. Nenhum efeito agiu nesta rodada. Placar: 1 × 0."
[3b] slots de efeitos OK - "Escudo abençoado (bênção) + Escudo amaldiçoado (maldição)" / "Força (bênção) + Sacrifício (maldição)"
[4] fim de partida OK - "FIM DE PARTIDA: Jogador 1 venceu! Placar final: 5 × 0." | botao: inline-block
[5] teclado bloqueado OK apos fim
[6] Jogar novamente OK - HPs = 10 / 10
[7] pos-reinicio + empate OK - "Empate (Papel × Papel) — nenhum dano. Nenhum efeito agiu nesta rodada. Placar: 0 × 0."
[8] botao voltar OK - location.replace -> ../index.html
[9] F4 efeitos OK - HP2 = 4 | feedback: "Jogador 1 venceu a rodada (Tesoura derrota Papel)! Jogador 2 perdeu 6 PV. Efeitos que agiram — Jogador 1: Força, Sacrifício | Jogador 2: nenhum. Placar: 1 × 0."

SMOKE TEST F3: 8/8 verificacoes PASSARAM
SMOKE TEST F4: 1/1 verificacao PASSOU (rodada com efeitos que agem)
EXIT=0
```

> As 8 verificações originais continuam **literalmente** as mesmas (HP 10/10, dano base 2 → HP2=8, fim de partida, teclado bloqueado, reinício, empate 0/0, botão voltar). O que foi acrescentado: (i) fila determinística de `Math.random` (24 primeiras chamadas = 6 rodadas com efeitos **neutros** para esses desfechos — P1: Escudo abençoado + Escudo amaldiçoado; P2: Força + Sacrifício —; depois `0,0,0,0` → Força + Sacrifício nos dois lados); (ii) `keyup` (`solta()`) antes do check 9, porque o smoke nunca soltava teclas e cada `tecla()` resolvia uma rodada extra; (iii) novas verificações 3b (slots), limpeza de slots no check 6 e check 9 (rodada com efeitos que agem: 2+1+3 = 6 de dano, HP2 10→4).

### 5.4 Grep de restrições

```
rg -n "void efeitos" "projeto-jokenpo/jogo turno" "projeto-jokenpo/testes"
exit=1 (1 = sem ocorrências)          → eliminado do código

rg -n "void efeitos" projeto-jokenpo/
projeto-jokenpo/relatorios\F3-tentativa-1.md:99: ... (1 ocorrência)
→ única ocorrência restante é o RELATÓRIO HISTÓRICO da F3 (artefato de fase
  anterior, não editado por regra de preservação); o código está limpo.

rg -n "alert\(" "projeto-jokenpo/jogo turno/jogo-de-turno"
exit=1 (1 = sem ocorrências)          → alert( = 0 em todo o jogo
```

### 5.5 `git status --porcelain` (em `projeto-jokenpo/`) → baseline intacta, nenhum commit

```
 M "jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html"
 M "jogo turno/jogo-de-turno/DUELO_GAME/duel.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"
?? PLANO.md
?? "jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs"
?? relatorios/
?? testes/
```

Exatamente os 4 ` M` conhecidos (F2/F3, não tocados nesta fase) + untracked conhecidos. `efeitos.test.mjs` está dentro do `?? testes/` (untracked). Nenhum commit, nenhum push, nenhum arquivo versionado alterado, `JKP.css`/HTMLs fora do escopo sem mudança.

---

## 6. Evidências dos critérios da Fase 4

| Critério (PLANO F4) | Evidência |
| --- | --- |
| 6 efeitos funcionam conforme a ajuda, item a item | 31 testes em `efeitos.test.mjs`: cada efeito no resultado **certo** (7 testes) e **errados** (5 testes: Força derrota/empate, Escudo abençoado vitória/empate, Sorte vitória/derrota, Sacrifício derrota/empate, Escudo amaldiçoado vitória/empate; o "caso contrário" do Azar em vitória E derrota é coberto nos testes de resultado **certo**) |
| Testes cobrem 6 efeitos + limites; `node --test` 100% | 46/46 (15 originais + 31 novos), exit 0 |
| Nenhum efeito acumula além do permitido | limite 1+1 validado (lista → `Error`, tipo trocado → `Error`); varredura de 768 combinações com dano inteiro ≥ 0 |
| Sorteio aleatório por rodada, 1+1 | `sortearEfeitos` chamada 2×/rodada em `verificarJogadas`; determinística só via injeção |
| UI dos efeitos | smoke checks 3b/9: slots preenchidos e feedback `Efeitos que agiram` |

---

## 7. Lacunas e limitações conhecidas

1. **Conflito textual na ajuda:** a linha 38 da ajuda diz "Para selecionar as bençaos e maldicoes, utiliza-se respectivamente as mesmas teclas…", mas a linha 42 diz "cada jogador **recebe** bênçãos e maldições **aleatórias**". O escopo desta fase manda **sorteio aleatório** (tarefa 4.2) — implementado assim; a frase de seleção manual fica registrada como pendência de texto/possível feature (não alterei `ajuda.html`; pode ir para F7/backlog).
2. **Aleatoriedade real (navegador)** não é coberta por teste automatizado (impossível sem injetar `random`); o contrato de `sortearEfeitos` está coberto com `random` injetado e o smoke usa fila determinística. Validar no teste manual.
3. **`void efeitos`** só sobrevive no relatório histórico F3 (não editado por preservação de artefato de fase anterior).
4. **Objeto de efeito com `id` válido mas sem `tipo`** (ex.: `{id:'forca'}`) é aceito — o id canônico manda; com `tipo` trocado no id → `Error`. Registrado como decisão de robustez.
5. **Comportamento de teclas do smoke:** sem `keyup`, teclas "pressionadas" fazem cada `tecla()` resolver rodada — contornado com `solta()` no check 9; a formalização (keyup/`e.repeat`/`preventDefault`) é escopo da **F5** (já no backlog).
6. `deltasDoEfeito` tem ramo `default` defensivo para id desconhecido; na prática `normalizarEfeitos` já barra antes (defesa em profundidade).

---

## 8. Teste manual (para aprovação) — passos, entradas e resultado esperado

**Entradas:** servidor local (Live Server) servindo a pasta `jogo turno/jogo-de-turno/` (obrigatório por `type="module"`), navegador moderno, teclado.

1. Abrir `DUELO_JKP/JKP.html` (via menu ou direto) → console **sem erros**; HP 10 × 10.
2. Jogar W/A/D (P1) e I/J/L (P2) em várias rodadas → a cada rodada os slots `buff e maldiçoes` de cada lado mostram **2 efeitos** no formato `Força (bênção) + Sacrifício (maldição)`; trocam a cada rodada (sorteio novo).
3. Observar o feedback: linha do resultado (frases originais `venceu a rodada` / `Empate`) **+** `Efeitos que agiram — Jogador 1: … | Jogador 2: …` (ou `Nenhum efeito agiu nesta rodada.`) **+** placar; conferir o PV perdido com os valores da ajuda (ex.: vitória com Força → 3; empate com Sorte → 1; derrota com Escudo abençoado → 1; vitória com Sacrifício → 5 ao oponente e vencedor sem dano; derrota com Escudo amaldiçoado → 3 para si e 2 de volta; empate com Maldição do azar → 4; vitória/derrota com Maldição do azar → 2 para si).
4. Conferir item a item contra `DUELO_AJUDA/ajuda.html` (mesmas 6 regras e valores).
5. Zerar um PV → `FIM DE PARTIDA` + `Jogar novamente` → HPs, placar, imagens **e slots de efeitos** zerados; nova partida sorteia de novo.
6. Nenhum `alert` em nenhum momento; nenhum erro de console.

**Resultado esperado:** tudo acima sem divergência da ajuda; efeitos limitados a 1 bênção + 1 maldição por jogador por rodada.

---

## 9. Situação e próxima ação

- **Situação: AGUARDANDO_APROVACAO.**
- Verificações automáticas obrigatórias: `node --check` 5/5 exit 0 · `node --test` **46/46** (15 originais intactos + 31 novos) · smoke **8/8 originais + 1 nova F4** exit 0 · `void efeitos` 0 no código · `alert(` 0 · `git status` = baseline conhecida, nenhum commit.
- **Próxima ação:** revisão/crítico executarem o teste manual da §8 e, se aprovado, registrar a aprovação da F4 e autorizar o início da Fase 5 (fluxo, timer e robustez).
