# Fase 5 — Fluxo, temporizador e robustez · Tentativa 1

**Situação: AGUARDANDO_APROVACAO** (verificações automáticas obrigatórias: 100% aprovadas)
**Executor:** Implementador · **Data:** 2026-12-23 · **Node:** v26.13.1 · **Repositório:** `projeto-jokenpo/` (branch `main`, HEAD `7bc56cd`, **nenhum commit nesta fase**)

---

## 1. Escopo executado

Conforme `PLANO.md` (Fase 5, tarefas 5.1–5.5 + item de backlog "F5/F6 (código)"):

| # | Tarefa | Artefato | Estado |
| --- | --- | --- | --- |
| 5.1 | `timerSet`: vírgula inválida corrigida (`let`/`const` corretos), `setInterval` guardado em `idContagem` e limpo com `clearInterval` ao fim da contagem, **sem reiniciar a cada keydown** | `DUELO_JKP/JKP.js` | ✅ |
| 5.2 | `keyup` funcional (comentado e **provado por teste**), `preventDefault()` nas teclas do jogo, auto-repeat ignorado via `e.repeat` | `DUELO_JKP/JKP.js` | ✅ |
| 5.3 | Guardas: `JKP.html` sem `localStorage`/sem dados da partida (ou storage que lança) → redireciona ao menu, sem exibir "null" e sem registrar o jogo | `DUELO_JKP/JKP.js` | ✅ |
| 5.4 | Botões HOME/voltar consistentes em todas as telas; fluxo menu → nomes → partida → resultado → menu sem refresh manual | `DUELO_GAME/duel.html` (HOME novo) + verificação das demais | ✅ |
| 5.5 | Testes manuais do fluxo completo: script passo a passo na §7 deste relatório | este relatório | ✅ |
| 5.6 | Backlog: `efeitoAge` **derivado** de `deltasDoEfeito` (refactor puro — 1 ponto de verdade em vez de 2 switches) | `DUELO_JKP/jogo-logica.mjs` | ✅ (feitas as 46+1 verificações antes de aceitar o refactor) |

**Não alterado (fora do escopo ou preservado por fase anterior):** `JKP.html` (hash idêntico ao da F2/F4), `ajuda.html` (textos = F7), `duel.js`, `duel.css`, `JKP.css`, `style.css`, `script.js`, `index.html`, `ajuda.js`, `jogo-logica.test.mjs` (suite original intacta), `PLANO.md`, relatórios F1–F4, nenhum commit/push/instalação/remoção de arquivo.

---

## 2. Decisões e interpretações

1. **Escopo do `timerSet` (5.1):** o código antigo (`timer = duracao, minutos, segundos`) era uma expressão vírgula com identificadores não declarados → `ReferenceError` em módulo (estrito) no primeiro pressionamento de `T`; o `setInterval` nunca era limpo e era recriado **a cada keydown** enquanto `teclasPressionadas['t']` ficava marcada (dívida da Fase 1). A versão nova: `let idContagem` (declarado **fora** do listener — dentro dele seria recriado a cada tecla e o bug de duplicação voltaria), guarda `if (idContagem !== null) return`, contagem regressiva real `00:03 → 00:00` com `pintar()`, `clearInterval` + `idContagem = null` ao fim.
2. **Disparo do timer:** a condição deixou de ser `teclasPressionadas['t']` (efeito colateral de qualquer keydown com `T` marcada) e passou a ser `e.key === 't'` — o timer inicia **na tecla T em si**. Combinado com a guarda do item 1 e com `e.repeat`, uma contagem nunca gera intervalo duplicado; após o fim, um novo `T` inicia nova contagem (comportamento intencional de "recomeçar", não de "reiniciar por cima").
3. **Destino da contagem:** o texto passou a ser escrito no `<h3 id="contagem">` que o HTML já reserva para isso; antes escrevia-se no `<div id="blocoContagem">`, destruindo o filho `<h3>` a cada pintura.
4. **Escopo do `preventDefault` (5.2):** só as teclas **implementadas pelo código** (`W A D I J L` + `T`, constante `TECLAS_DO_JOGO`). As setas aparecem no texto da ajuda, mas não são teclas do jogo — reconciliar o texto é F7 (fora do escopo). `preventDefault` é chamado **antes** do guard de fim de partida (a página não rola nem após o FIM).
5. **`e.repeat`:** retorno imediato no topo do `keydown` — segurar a tecla não gera eventos novos (dano real indevido do backlog da F4 eliminado). O `keyup` (corrigido na F4/1.1) libera a tecla: uma tecla solta não "joga sozinha" na rodada seguinte.
6. **Guarda de dados (5.3):** `lerNomePartida()` devolve `null` para valor ausente, não-string, vazio/só-espacos, ou quando `localStorage.getItem` **lança** (modo privado/bloqueado). Com qualquer nome ausente → `console.warn` + `window.location.replace('../index.html')` na carga do módulo; o handler de jogo faz `return` no topo (nenhum listener de teclado, nenhuma UI, nenhum "null" na tela). Os `console.log` que imprimiam `null` no console foram removidos. Com dados válidos, o fluxo é idêntico ao anterior (controle do smoke: cenário D).
7. **HOME na tela de nomes (5.4):** `duel.html` era um beco sem saída (o `duel.js` comenta "removido funcao devoltar"). Adicionado `<nav>` com link **puro** `../index.html` (sem JS, não depende da animação de digitação, não cria dependência de `duel.js`). As demais telas já estavam consistentes: `index.html` (menu, origem), `JKP.html` (HOME + AJUDA + botão "voltar"), resultado (botões "voltar" + "Jogar novamente"), `ajuda.html` (HOME + GAME) — todos verificados item a item na §5.
8. **`efeitoAge` (5.6):** aceito como refactor puro **após** medir: para os 6 efeitos × 3 desfechos, `causa !== 0 || sofre !== 0` é equivalente exato ao switch antigo (deltas de ação sempre ≠ 0; `NENHUM_AJUSTE` = `{0,0}`). A única divergência é id desconhecido (agora propaga o erro de `deltasDoEfeito` em vez de `false`) — caminho inalcançável, pois `normalizarEfeitos` barra antes. **Prova de regressão:** 47/47 testes + teste novo de consistência (efeito listado ⟺ muda o dano; 36 combinações).
9. **Testes:** o smoke da F3/F4 foi **ampliado** (8 + 1 verificações originais preservadas literalmente; +5 da F5); criado smoke novo da guarda (4 cenários); `efeitos.test.mjs` ampliado em 1 teste; `jogo-logica.test.mjs` intocado. Harness: `setInterval`/`clearInterval` globais substituídos por armazenamento manual (conta intervalos ativos e "tickle" sem tempo real); eventos de tecla passaram a carregar `preventDefault` e `repeat: false`.

**Execuções intermediárias registradas (transparência — falhas de harness, não de lógica):** (i) 1ª execução do smoke ampliado falhou com `e.preventDefault is not a function` — stub sem o método (corrigido no stub); (ii) 2ª falhou em "10 rodadas" porque os spies de `[10]` rodavam com `W`/`J` ainda presos do check 9 e resolveram uma rodada com dano que encerrou a partida (corrigido liberando as teclas antes); (iii) 3ª falhou na asserção de placar — esqueci o reinício do check 6 (placar 1×0, não 6×0; corrigido); (iv) teste novo da F5 falhou colocando bênção no campo `maldicao` (validação da F4 correta; corrigido para o campo natural, 36 combinações). Nenhuma falha restante.

---

## 3. Artefatos e hashes SHA-256 (antes → depois)

| Artefato | Ação | SHA-256 antes | SHA-256 depois |
| --- | --- | --- | --- |
| `jogo turno/jogo-de-turno/DUELO_JKP/JKP.js` | modificado (5.1/5.2/5.3) | `3A33B82E1949B1DA8BE47DA6B2E12FC20AD36474B4B7270B3A499CF0D6C48CF0` | `EBF1CA949AABF41F9F42EEF943295F6AF12914CED44ED6014CE627629B8B027C` |
| `jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs` | modificado (5.6) | `5723C0315E3D685D9DB4D5D5E61493B50DC6D946CA8874CFC781F1D94E2FFF84` | `E97AAB5FE6E5536817449C86D6965F661FF25B864D810D72D541CDDCB08317E3` |
| `jogo turno/jogo-de-turno/DUELO_GAME/duel.html` | modificado (5.4 — HOME) | `6FFC23114E67974D34FB5F912E88DEFECA18480C1CFCED952F7FD8FC63837271` | `3CF6FEAB93086C5304E9D54AC597E317EA2C26CE2D033021E1D7DED7BEE05471` |
| `testes/fluxo-jogo.smoke.mjs` | ampliado (+F5: verificações 10–14, harness de timers, stubs de evento) | `0453BA4E200160C6B735953B555213BBE3864F9C099EF72CA02D1D66206E8A60` | `2A626F7DCE00395FD5E04FCDFD0B4BF87E3C9C318CD7BAE2E33DE8C066EFE969` |
| `testes/guarda-localstorage.smoke.mjs` | **criado** (5.3 — 4 cenários) | — (não existia) | `F9E61C67D572F228CC8F9681F53CEAA858F19139A7101227DAA1FAE33FB1C075` |
| `testes/efeitos.test.mjs` | ampliado (+1 teste de consistência 5.6) | `9B5A73896E916D6310FABB08BD01EDC7DA60F7C326D84202AE86C9BA2C82146F` | `B44A8A09007DC770788099C4579FDEADCCFFE6E35BA096F5EEB65581E1095AC9` |
| `relatorios/F5-tentativa-1.md` | **criado** (este relatório) | — (não existia) | auto-referência impossível; hash calculado após a gravação e informado ao Coordenador fora do relatório |
| `jogo turno/jogo-de-turno/DUELO_JKP/JKP.html` | **intocado** | `E66E75B767CB60DB7547663AAF4F3FF912D5B4E0AB070EF24C6788E642BF9AC5` | `E66E75B767CB60DB7547663AAF4F3FF912D5B4E0AB070EF24C6788E642BF9AC5` |
| `jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html` | **intocado** (textos = F7) | `2C128E12A7AFD0F433F99EF77DD5A9EAD75758C96F08AF4C558D2A820C5F3A79` | `2C128E12A7AFD0F433F99EF77DD5A9EAD75758C96F08AF4C558D2A820C5F3A79` |
| `jogo turno/jogo-de-turno/DUELO_GAME/duel.js` | **intocado** | `B37EBB66F342FFCB5B11C4ECD4F4ED5E9A3B593D356F7E7CB85974E59B2E9E80` | `B37EBB66F342FFCB5B11C4ECD4F4ED5E9A3B593D356F7E7CB85974E59B2E9E80` |
| `testes/jogo-logica.test.mjs` | **intocado** (15 testes originais) | `4B74E85E6C3BF1857DA1C9480BA95EDB96300FD56686F8C6A010F025A20D2CD7` | `4B74E85E6C3BF1857DA1C9480BA95EDB96300FD56686F8C6A010F025A20D2CD7` |

---

## 4. Comandos e saídas literais

### 4.1 `node --check` (sintaxe) → 6/6 exit 0

```
node --check "projeto-jokenpo/jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"; echo "JKP.js EXIT=$LASTEXITCODE"
node --check "projeto-jokenpo/jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs"; echo "jogo-logica.mjs EXIT=$LASTEXITCODE"
node --check "projeto-jokenpo/testes/fluxo-jogo.smoke.mjs"; echo "fluxo-jogo.smoke.mjs EXIT=$LASTEXITCODE"
node --check "projeto-jokenpo/testes/guarda-localstorage.smoke.mjs"; echo "guarda-localstorage.smoke.mjs EXIT=$LASTEXITCODE"
node --check "projeto-jokenpo/testes/efeitos.test.mjs"; echo "efeitos.test.mjs EXIT=$LASTEXITCODE"
node --check "projeto-jokenpo/testes/jogo-logica.test.mjs"; echo "jogo-logica.test.mjs EXIT=$LASTEXITCODE"
```

```
JKP.js EXIT=0
jogo-logica.mjs EXIT=0
fluxo-jogo.smoke.mjs EXIT=0
guarda-localstorage.smoke.mjs EXIT=0
efeitos.test.mjs EXIT=0
jogo-logica.test.mjs EXIT=0
```

### 4.2 `node --test` → 47/47, 100% pass (46 originais + 1 novo da F5)

```
node --test "projeto-jokenpo/testes/jogo-logica.test.mjs" "projeto-jokenpo/testes/efeitos.test.mjs"
...
ℹ tests 47
ℹ suites 0
ℹ pass 47
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 207.9048
TEST EXIT=0
```

Também varrendo o diretório inteiro (mesmo resultado — as suítes são as duas):

```
node --test "projeto-jokenpo/testes/"
ℹ tests 47
ℹ pass 47
ℹ fail 0
DIR-TEST EXIT=0
```

> A suite original `jogo-logica.test.mjs` permanece com seus 15 testes intactos; `efeitos.test.mjs` vai de 31 → 32 testes (novo: "F5 consistência: efeitosAtivos lista o efeito IFF calcularDano muda o dano (36)"). **46 testes da F4 continuam todos presentes e passando.**

### 4.3 Smoke de integração → 8/8 F3 + 1/1 F4 + 5/5 F5, exit 0

```
node projeto-jokenpo/testes/fluxo-jogo.smoke.mjs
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
[10] F5 preventDefault OK - w chamou 1 x | tecla fora do jogo chamou 0 x
[11] F5 10 rodadas OK - HP = 10 / 4 | rodadas totais na partida: 17 | intervalos ativos: 0
[12] F5 timer OK - contagem 00:03 -> 00:00, 1 intervalo, 2 contagens limpas | intervalos ativos: 0
[13] F5 repeat/keyup OK - keyup e e.repeat bloqueiam rodada indevida; pressão normal resolve a rodada
[14] F5 fluxo OK - "FIM DE PARTIDA: Jogador 1 venceu! Placar final: 2 × 0." | location: ../index.html | intervalos: 0

SMOKE TEST F3: 8/8 verificacoes PASSARAM
SMOKE TEST F4: 1/1 verificacao PASSOU (rodada com efeitos que agem)
SMOKE TEST F5: 5/5 verificacoes PASSARAM (preventDefault, 10 rodadas sem intervalo, timer, repeat/keyup, fluxo resultado->menu)
EXIT=0
```

> As 8 verificações F3 e a 1 da F4 continuam **literalmente** as mesmas (HP 10/10, dano base 2 → HP2=8, fim de partida, teclado bloqueado, reinício, empate 0/0, botão voltar, rodada com efeitos 6 PV).

### 4.4 Smoke da guarda (tarefa 5.3) → 4/4 cenários, exit 0

```
node projeto-jokenpo/testes/guarda-localstorage.smoke.mjs
Partida sem dados no localStorage — voltando ao menu.
[A sem dados] redirecionamentos: 1 | listeners keydown: 0 | nomes sem "null": true
Partida sem dados no localStorage — voltando ao menu.
[B storage indisponível] redirecionamentos: 2 | listeners keydown: 0 | nomes sem "null": true
Partida sem dados no localStorage — voltando ao menu.
[C nome em branco] redirecionamentos: 3 | listeners keydown: 0 | nomes sem "null": true
[D dados válidos] redirecionamentos: 3 | listeners keydown: 1 | nomes sem "null": true

GUARDA LOCALSTORAGE F5: 4/4 cenarios PASSARAM (A/B/C redirecionam, D joga)
EXIT=0
```

Cenários: **A** = `getItem` devolve `null`; **B** = `localStorage` lança exceção (modo privado); **C** = nome em branco (`'   '`); **D** = dados válidos (controle: sem redirect, nomes exibidos, jogo registrado). Cada cenário reexecuta o `JKP.js` real via query string (`?cenario=...`), que o loader ESM do Node trata como módulo independente.

### 4.5 Higiene do código (inspeção)

```
Select-String -Pattern "alert\(|addEventListenerH" nos .js do jogo
→ 0 ocorrências (equivalente a exit=1 no grep)

Select-String -Pattern "setInterval" em DUELO_JKP/JKP.js
setInterval em JKP.js: 3 ocorrencia(s)
linha 268: // setInterval nunca era limpo e era chamado de novo a cada keydown   (comentário)
linha 273: let idContagem = null; // id do setInterval ativo (null = sem contagem)  (comentário)
linha 286: idContagem = setInterval(() => {                                     (CHAMADA REAL — única)
```

**Única chamada real de `setInterval` em todo o jogo**, guardada por `idContagem` e com `clearInterval` correspondente na linha 291.

### 4.6 `git status --porcelain` (em `projeto-jokenpo/`) → baseline intacta, nenhum commit

```
git -C "projeto-jokenpo" status --porcelain
 M "jogo turno/jogo-de-turno/DUELO_AJUDA/ajuda.html"
 M "jogo turno/jogo-de-turno/DUELO_GAME/duel.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.html"
 M "jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"
?? PLANO.md
?? "jogo turno/jogo-de-turno/DUELO_JKP/jogo-logica.mjs"
?? relatorios/
?? testes/
EXIT=0

git -C "projeto-jokenpo" log --oneline -1
7bc56cd Merge pull request #1 from Celso-Bastos/master
EXIT=0
```

Exatamente os 4 ` M` conhecidos da baseline (F1–F4) + untracked conhecidos. Os arquivos novos/alterados da F5 estão dentro de `?? testes/` e `?? relatorios/`. **Nenhum commit, nenhum push, nenhuma instalação, nenhum arquivo removido.** Os hashes da §3 provam que `ajuda.html`, `JKP.html`, `duel.js` e `jogo-logica.test.mjs` não foram tocados.

### 4.7 Versões e integridade

```
node --version
v26.13.1

git -C projeto-jokenpo log --oneline -1
7bc56cd Merge pull request #1 from Celso-Bastos/master   (HEAD inalterado; baseline de integridade do PLANO.md confirmada)
```

---

## 5. Evidências dos critérios da Fase 5

| Critério (PLANO F5) | Evidência |
| --- | --- |
| **5.1** `timerSet` corrigido: `let`/`const` corretos, intervalo guardado, `clearInterval` ao fim, sem reinício a cada keydown | Código: `JKP.js:265–326` (`idContagem` fora do listener, guarda de não-reinício, `clearInterval` na linha 291, disparo só em `e.key === 't'`); smoke `[12]`: 1 intervalo por contagem, `00:03 → 00:00`, 2ª pressão durante a contagem **não** reinicia, 2 contagens limpas → `intervalos ativos: 0` |
| **5.2** `keyup` funcional; `preventDefault` nas teclas do jogo; auto-repeat ignorado | `preventDefault`: smoke `[10]` (tecla `w` chama 1×, tecla fora do jogo 0×). `e.repeat`: smoke `[13b]` (`tecla('w', {repeat:true})` não registra jogada; sem rodada; pressão normal resolve +4 chamadas). `keyup`: smoke `[13a]` (tecla solta não "joga sozinha" — 0 chamadas de sorteio = 0 rodadas) |
| **5.3** Guarda de `localStorage` → menu em vez de "null" | Smoke `guarda-localstorage.smoke.mjs`: cenários A/B/C redirecionam (`../index.html`), 0 listeners de teclado, 0 UI de jogo, nomes nunca "null"; cenário D (controle) joga normal. `console.warn` literal na saída |
| **5.4** HOME/voltar consistentes; fluxo completo sem refresh | Auditoria: `index.html` (origem) · `duel.html` (**HOME novo** — único beco antes) · `JKP.html` (HOME + AJUDA + `#voltar` → `../index.html`) · resultado (`#voltar` + `Jogar novamente`, criado na F3) · `ajuda.html` (HOME + GAME). Smoke `[8]` (voltar → menu) e `[14]` (FIM DE PARTIDA → voltar → `../index.html`, 2ª navegação) |
| **5.5** Teste manual do fluxo completo | §7 deste relatório (passo a passo com entradas e resultado esperado) |
| **5.6** `efeitoAge` derivado de `deltasDoEfeito` | Código: `jogo-logica.mjs:240–249` (1 `switch` de regras, o resto deriva); teste novo de consistência (36 combinações: listado ⟺ muda o dano); **47/47** — os 46 testes da F4 seguem todos passando |
| **Critério: nenhum `setInterval` órfão após 10 rodadas** | (i) Inspeção: 1 única chamada real em todo o jogo (`JKP.js:286`), com guarda e `clearInterval` (`§4.5`). (ii) Teste: smoke `[11]` executa **10 rodadas** e asserts `intervalos ativos: 0`; `[12]` duas contagens completas → 0; `[14]` estado final → 0. Rodadas não criam timer algum |
| **Critério: fluxo completo jogável do início ao fim sem refresh manual** | Smoke: `[1]–[14]` percorrem carga → rodadas → FIM → "Jogar novamente" → mais rodadas → FIM → voltar ao menu, todo por eventos (nenhuma recarga; a única navegação é por botão). Validção humana na §7 |

---

## 6. Lacunas e limitações conhecidas

1. **`Enter` nos inputs de nome (`duel.html`) ainda submete o formulário e recarrega a página** (form com 1 campo, sem handler de submit). Não é refresh *manual* nem está no escopo exato da 5.4 (botões/fluxo) — registrado para F7 (ou F6 se desejado). Correção seria 1 atributo/linha em `duel.html` ou `duel.js`.
2. **Setas do teclado:** a ajuda diz que o P2 usa setas, mas o código usa `I/J/L`. `preventDefault` cobre apenas as teclas do código; a reconciliação do texto é F7 (escopo explícito de F7.1/textos — não alterei `ajuda.html`).
3. **Aleatoriedade real do navegador** (sorteio de efeitos) segue sem cobertura automatizada — mesma lacuna da F4; contrato coberto com `random` injetado e fila determinística no smoke.
4. **Uso do contador `T`** não é documentado na ajuda (é um contador de 3 s herdado do código original). Comportamento preservado e corrigido; remover/documentar é decisão de produto (F7).
5. **Redirecionamento da guarda:** ao abrir `JKP.html` sem dados, a troca de página é imediata (`location.replace`); em navegador real pode-se ver o frame inicial por um instante — comportamento aceito (é um redirect, não um loop). Voltar (botão do navegador) a `JKP.html` sem dados → novo redirect ao menu.
6. **Escopo não tocado conforme autorização:** `PLANO.md` (Coordenador), relatórios F1–F4, `.gitignore`/README/remoções (F6), textos da ajuda (F7), `<title>replit`/acessibilidade/responsividade (F7). `ESTADO.md` não foi editado: ele pertence ao protocolo F00–F06 (ciclo encerrado); o estado da F5 é o do `PLANO.md`, já registrado como `EM_EXECUCAO` pelo Coordenador.
7. **Commits/push:** nenhum feito — exigem autorização específica do usuário (item 7 de `CONTROLE.md`).

---

## 7. Teste manual (tarefa 5.5) — passos, entradas e resultado esperado

**Entradas:** servidor local (Live Server ou `python -m http.server`) servindo a pasta `projeto-jokenpo/jogo turno/jogo-de-turno/` (**obrigatório** por causa do `type="module"` no `JKP.html`), navegador moderno (Chrome/Firefox/Edge), teclado, DevTools aberto na aba **Console** (para conferir ausência de erros) e, no passo 10, também na aba **Application → Local Storage**.

### A. Fluxo completo sem refresh (critério 5.4)

1. Abrir `http://localhost:<porta>/index.html` → menu "THE DUEL". **Esperado:** sem erros no console.
2. Clicar **INICIAR** → `DUELO_GAME/duel.html`. **Esperado:** texto digitando sozinho; após ~5 s os campos aparecem; **link `HOME` visível no topo** (novo).
3. Clicar em `HOME`. **Esperado:** volta ao menu **sem** apertar F5 e **sem** recarregar manualmente (a navegação é por link). Voltar: INICIAR de novo.
4. Digitar "Alice" e "Bob" e clicar **Pronto** → `DUELO_JKP/JKP.html`. **Esperado:** nomes exibidos (**nunca "null"**), HP `10 × 10`, console sem erros.
5. Jogar 2–3 rodadas (`W/A/D` para P1, `I/J/L` para P2). **Esperado:** a cada rodada o feedback mostra resultado + efeitos + placar; slots `buff e maldiçoes` com 2 efeitos; imagens resetam.
6. Zerar um PV → **FIM DE PARTIDA** + botão **Jogar novamente**. Clicar em **Jogar novamente** → HPs, placar e slots zerados, **sem refresh**.
7. Zerar de novo → clicar em **voltar** (ou `HOME` no topo) → menu. **Esperado:** chega ao menu por botão, sem F5.
8. Conferir no console: **zero** `TypeError`/`ReferenceError`/warnings inesperados durante todo o percurso.

### B. Teclado — keyup, auto-repeat e rolagem (critério 5.2)

9. **Auto-repeat:** pressionar e **segurar** `W` (depois `I`). **Esperado:** uma única jogada é registrada (imagem muda 1×); segurar não gera rodadas nem dano em rajada — o HP **não** despenca. Repetir com `I/J/L`.
10. **keyup:** numa rodada recém-resolvida, soltar todas as teclas e pressionar **só** `I`. **Esperado:** NÃO há rodada nova (o P1 não "joga sozinha" com a tecla solta); ao pressionar `W` em seguida, a rodada resolve normalmente.
11. **Rolagem:** com a barra de rolagem da página visível (janela estreita), pressionar `W A D I J L T`. **Esperado:** a página **não** rola (preventDefault). `K` (tecla fora do jogo) continua comportada pelo navegador.

### C. Temporizador (critério 5.1)

12. Pressionar `T`. **Esperado:** aparece `00:03` e desce `00:02 → 00:01 → 00:00` em passos de 1 s exatos (sem "pulos" — seriam intervalos duplicados), **parando** em `00:00`.
13. Pressionar `T` de novo **durante** a contagem. **Esperado:** **não** reinicia (continua de onde parou) e não acelera; após `00:00`, um novo `T` inicia nova contagem.
14. Segurar `T` pressionado. **Esperado:** auto-repeat ignorado — uma contagem por pressão.
15. Rodar 10+ rodadas e repetir o passo 12. **Esperado:** comportamento idêntico (nenhum `setInterval` órfão — evidência automática: smoke `[11]`, `[12]`, `[14]`).

### D. Guarda de `localStorage` (critério 5.3)

16. No DevTools: **Application → Local Storage → apagar** os itens `jogador1`/`jogador2` (ou usar uma janela anônima/novo perfil). Em seguida, abrir `DUELO_JKP/JKP.html` **direto pela barra de endereço**.
17. **Esperado:** a página **redireciona ao menu** (`index.html`) em menos de 1 s; em nenhum momento aparece **"null"** nos campos de nome; console avisa `Partida sem dados no localStorage — voltando ao menu.`; a partida não fica jogável (sem reação ao teclado durante o flash).
18. Repetir com nomes em branco (menu → INICIAR → deixar um campo vazio → Pronto). **Esperado:** mesmo redirecionamento ao menu (o formulário não força reload — clique no **Pronto**, não Enter; ver lacuna 1 da §6).

**Resultado esperado geral:** todos os itens A–D sem divergência, console limpo, e o fluxo menu → nomes → partida → resultado → menu executado inteiramente por botões, sem um único F5 manual.

---

## 8. Situação e próxima ação

- **Situação: AGUARDANDO_APROVACAO.**
- Verificações automáticas obrigatórias: `node --check` **6/6 exit 0** · `node --test` **47/47** (46 da F4 intactos + 1 novo da F5) · smoke de fluxo **8/8 F3 + 1/1 F4 + 5/5 F5** exit 0 · smoke da guarda **4/4** exit 0 · `setInterval` real: 1 ocorrência com `clearInterval` · `alert(`/`addEventListenerH`: 0 · `git status` = baseline conhecida, **nenhum commit** (HEAD `7bc56cd`).
- **Próxima ação:** Revisor e Crítico executarem o teste manual da §7 (item A–D) e, se aprovado, registrar a aprovação da F5 e autorizar o início da **Fase 6 — Higiene do repositório** (que exige autorizações específicas de remoção de arquivos versionados e commit, pedidas separadamente).
