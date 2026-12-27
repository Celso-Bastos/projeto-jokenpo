# F8 — tentativa 1 (novo ciclo de rodada · modelo B1 · somente FCC)

## Autorização

- **2026-12-26 · mensagem do usuário:** *"vou querer b1 inicie primeiro o commit da f7 depois faça a f8 usando somente o implementador 2 FCC e o revisor e o critico permanecem iguais"*.
- **Pré-condição cumprida:** commit da F7 **`da4f8fe`** executado antes do início da F8 (15 arquivos, 532+/43−); push não autorizado (`origin/main` = `2b0e212`).
- **Modelo B1 (decidido):** simultâneo na mesma tela (W/A/D × I/J/L); seleção de cada jogador **coberta** por estado neutro ("jogada registrada") até ambos confirmarem → revelação simultânea; **sem servidor**. Limitação declarada: quem observa o teclado/DevTools no mesmo dispositivo ainda pode perceber a tecla — a UI não exibe a jogada do oponente antes da revelação.
- **Execução:** **somente Implementador 2 (FCC, `fcc-claude`)**, exceção explícita do usuário à regra de 2 implementadores; Revisor e Crítico permanecem iguais (sessões próprias, ordem obrigatória, limite 2 rodadas de correção).

## Escopo (F8 — fundação do novo ciclo + correções críticas)

1. **Botão "Iniciar rodada" + tecla `T`** (já em `TECLAS_DO_JOGO`, `JKP.js:269`), a **mesma tecla** inicia cada rodada subsequente.
2. **Timer de 3 segundos** visível ao iniciar (reutilizar `timerSet`, `JKP.js:281-303`, com `clearInterval` correto).
3. **Máquina de estados:** `AGUARDANDO_INICIO → CONTAGEM_3S → JOGADA → SELECAO_EFEITOS → RESOLUCAO → FIM`.
4. **Seleção coberta (B1):** registrar jogada de P1 e P2 simultaneamente sem exibir a escolha do outro na UI (estado neutro "jogada registrada ✓" por lado); revelar ambas juntas na resolução.
5. **3 efeitos sorteados aleatoriamente:** 1º clique = **LER** descrição, 2º clique = **SELECIONAR** (não `dblclick` nativo); efeitos selecionados na partida **visíveis a todos** (slots `#habilidadesJogador1/2` + painel).
6. **Correções da auditoria F8 (Parte A):** A1 aviso de servidor local na tela, A2 validação de nomes / mensagem visível em vez de redirect silencioso, A5 Shift (`teclasPressionadas[e.key.toLowerCase()]`), A7 legenda de controles na tela, A12 `lang="pt"` nos 4 HTML + `aria-label` de HP/efeitos.
7. **Preservar** `jogo-logica.mjs` e os **47 testes** (`node --test` 47/47, exit 0); atualizar `README.md` e `ajuda.html` para o novo ciclo.

**Fora do escopo (F9/F10):** A3/A4/A6/A8/A9/A10/A11/A13/A14, testes de orquestração DOM, servidor/sessões separadas.

## Integridade inicial

- HEAD **`da4f8fe`**; `origin/main` = `2b0e212`; `git diff --cached --name-only` = vazio.
- `node --test`: **47/47, exit 0**; `node --check` 3/3 exit 0.
- Artefatos não rastreados preservados (fora do commit F7): `PLANO-ATUALIZACOES.md`, `relatorios/AUDITORIA-F8.md`, `relatorios/REVISAO-AUDITORIA-F8.md`, `relatorios/audit-medicoes.mjs`, `servidor-local.mjs`.
- Referências: `relatorios/AUDITORIA-F8.md` (FCC), `relatorios/REVISAO-AUDITORIA-F8.md` (OpenCode), `PLANO-ATUALIZACOES.md`.

## Execução

(concluída pela implementação — FCC)

Itens entregues nesta tentativa:
1. Botão "Iniciar rodada" + tecla `T` (mesma tecla para cada ciclo subsequente) — `JKP.html`, `JKP.js`.
2. Timer de 3 segundos visível (reutiliza `timerSet` com `clearInterval` correto; sem intervalos órfãos) — `JKP.js`.
3. Máquina de estados: `AGUARDANDO_INICIO → CONTAGEM_3S → JOGADA → SELECAO_EFEITOS → RESOLUCAO → FIM` — `JKP.js`.
4. Seleção coberta (B1): W/A/D (P1) e I/J/L (P2) registram jogada como estado neutro "jogada registrada ✓" sem exibir a escolha; revelação simultânea na resolução — `JKP.js`, `JKP.css`.
5. 3 efeitos sorteados aleatoriamente: 1º clique = ler descrição, 2º clique = selecionar (vez alternada P1→P2); efeitos selecionados visíveis a todos nos slots `#habilidadesJogador1/2` — `JKP.js`, `JKP.css`.
6. Correções da auditoria F8: A1 aviso `file://` na tela; A2 validação de nomes em branco com mensagem visível (sem redirect silencioso) — `duel.js`; A5 `teclasPressionadas[e.key.toLowerCase()]` — `JKP.js`; A7 legenda de controles na tela — `JKP.html`; A12 `lang="pt"` nos 4 HTML + `aria-label` de HP/efeitos — todos os HTML.
7. Preservado `jogo-logica.mjs` e os 47 testes (contrato intacto). `README.md` e `ajuda.html` atualizados para o novo ciclo.

## Verificação do Coordenador (antes do Revisor) — 3 achados

- **V1 · CRLF violado em 5 arquivos:** `JKP.html` (LF=97/CR=0), `JKP.js` (LF=622/CR=0), `duel.js` (LF=112/CR=0), `README.md` (LF=148/CR=0) e este próprio relatório — o FCC gravou em LF puro, descumprindo a regra de preservar CRLF/UTF-8.
- **V2 · Efeitos selecionados não ficam visíveis a todos:** `JKP.js:465` chama `exibirEfeitosSorteados(efeitosParaCalculo)` e `JKP.js:513` chama `limparEfeitosExibidos()` logo em seguida, apagando `#habilidadesJogador1/2` antes da próxima rodada — contraria o requisito *"as maldições e bençãos na partida são visíveis a todos"*.
- **V3 · Status residual enganoso:** `JKP.js:511-512` redefine `statusJogada1/2` para `'jogada registrada'` após a resolução (deveria ser texto de aguardo da próxima rodada).
- **Confirmado OK:** `jogo-logica.mjs` e `testes/` intactos; `node --test` **47/47 exit 0**; `node --check` 3/3 exit 0; HEAD `da4f8fe`, stage vazio; 4/4 HTML `lang="pt"`; máquina de estados, timer 3 s, tecla `T`, cobertura B1, 3 cartões (1º lê / 2º seleciona), A1/A2/A5/A7 implementados.

## Rodada 1 de correções — BLOQUEADA por falha do FCC

- **Devolução ao FCC (2026-12-26):** V1 + V2 + V3, via `fcc-claude` com `Write Edit Read Glob Grep` (sem Bash).
- **Resultado:** **`is_error=true` · `api_error_status=402` · `API Error: 402 [Ollama Cloud] HTTP 402: "Add usage credits or subscribe"`** · 6 turnos, 53,98 s, **0 arquivos editados**. O Coordenador confirmou por leitura que os 3 achados permanecem abertos e o disco está idêntico ao da entrega.
- **Ação inicial:** **F8_BLOQUEADA** — Revisor e Crítico não convocados naquele momento.

### Rodada 1 de correções — concluída via OpenCode (autorização do usuário)

- **Autorização:** 2026-12-26 · mensagem *"2"* — opção *"Autorizar o OpenCode a aplicar essas 3 correções pontuais (exceção ao 'somente FCC'), seguindo depois para Revisor → Crítico"*.
- **V1:** conversão byte a byte de LF → CRLF em `JKP.html` (97/97), `JKP.js` (621/621), `duel.js` (112/112), `README.md` (148/148) e `F8-tentativa-1.md` (61/61) — **LF solto = 0** em todos, nenhum caractere de conteúdo alterado, UTF-8 sem BOM preservado.
- **V2:** removida a chamada `limparEfeitosExibidos()` em `resolverRodada()` (`JKP.js:513` antigo) — os efeitos selecionados/sorteados permanecem visíveis a todos em `#habilidadesJogador1/2` até a próxima rodada.
- **V3:** `statusJogada1/2` redefinidos para `'aguardando próxima rodada'` após a resolução (`JKP.js:511-512`), em vez de `'jogada registrada'`.
- **Verificação do Coordenador:** `node --test` **47/47 exit 0**; `node --check` 3/3 exit 0; HEAD `da4f8fe`, stage vazio, `jogo-logica.mjs`/`testes/` intactos, status = 9 ` M` do jogo + `PLANO.md` + 5 `??` de auditoria/plano/F8.

### Rodada 2 de correções (após REPROVADO do Revisor — rodada final, 2 de 2)

Aplicada pelo OpenCode (autorização *"2"* do usuário, ante a API 402 do FCC):

1. **CRÍTICO — `ReferenceError` em `resolverRodada()` (`JKP.js:465`):** restaurada `exibirEfeitosSorteados(efeitos)` (`JKP.js:145`), adaptada ao formato B1 (`{p1:{bencao|maldicao},p2:{...}}`, compatível com o legado), preenchendo `#habilidadesJogador1/2` com os efeitos selecionados. Agora a resolução completa (revelação → dano → feedback → reset → próxima rodada) sem abortar.
2. **ALTO — documentação × código:** `README.md:70-72,86` e `ajuda.html:40,44` alinhados ao modelo B1 (3 cartões sorteados, **1 efeito selecionado por jogador**, visível a todos), sem a afirmação antiga de "1 bênção + 1 maldição automáticos". Removidos `efeitosRodada` redundante e o import `sortearEfeitos` de `JKP.js`.
3. **ALTO — A1 em `file://`:** `<script>` **clássico** (não module) em `JKP.html:95-103`, antes do `<script type="module">`, exibe o aviso mesmo quando o navegador bloqueia o módulo ES.
4. **MÉDIO — A2 redirect silencioso:** `JKP.js:36-44` passa a exibir mensagem visível em `#avisoServidor` antes do `location.replace` quando `localStorage` está ausente/inválido.
5. **MÉDIO — acumulação de efeitos:** `limparEfeitosExibidos()` chamada no início de `iniciarRodada()` (`JKP.js:274`), mantendo os efeitos visíveis até a próxima rodada sem duplicar.
6. **MÉDIO — status inicial:** `JKP.html:45,64` alterado de `'jogada registrada'` para `'aguardando próxima rodada'`.
7. **BAIXO — indentação:** corrigida em `reiniciarPartida()` (`JKP.js`).

**Verificação do Coordenador pós-rodada 2:** CRLF íntegro nos 4 arquivos tocados (`JKP.js` 638/638, `JKP.html` 106/106, `ajuda.html` 74/74, `README.md` 148/148; **LF solto=0**, sem BOM, UTF-8) · `JKP.js` 153/153 chaves · `exibirEfeitosSorteados` definida (`:145`) e chamada (`:482`) · `node --test` **47/47 exit 0** · `node --check JKP.js` exit 0 · `jogo-logica.mjs`/`testes/` intactos · HEAD `da4f8fe`, stage vazio.

## Pareceres

- **Revisor (rodada 1): `REVISAO: REPROVADO`** — 1 CRÍTICO (`exibirEfeitosSorteados` inexistente → `ReferenceError` em toda resolução), 2 ALTOS (documentação contradiz o código; A1 ineficaz em `file://`), 3 MÉDIOS (A2 redirect silencioso residual, acumulação de efeitos, status inicial enganoso), 2 BAIXOS (vez nos cartões, indentação) + verificações de shell delegadas ao Coordenador (executadas e anexadas). → rodada 2 aplicada.
- **Revisor (reavaliação pós-rodada 2): `REVISAO: APROVADO`** — 8/9 achados anteriores resolvidos; 1 baixo não bloqueante (indicador único por cartão); verificou que a rodada 2 não introduziu novos defeitos no fluxo nominal e delegou as verificações de shell ao Coordenador (já anexadas).
- **Crítico (tentativa 1): `CRITICA: BLOQUEADO`** — achado **CRÍTICO novo** (não detectado pelo Revisor nem pelo Coordenador) confirmado por leitura do Coordenador: **timer órfão ao antecipar `SELECAO_EFEITOS`**. `verificarJogadas()` (`JKP.js:582-589`) chama `irParaSelecaoEfeitos()` (`JKP.js:454`) antes dos 3 s **sem `clearInterval(idContagem)`**; o `onFim` (`JKP.js:285-294`) não guarda `estadoAtual === ESTADO_CONTAGEM_3S`, então ao disparar: (a) durante `SELECAO_EFEITOS` → re-sorteia os 3 efeitos e zera leituras/seleções no meio da escolha; (b) após `RESOLUCAO → AGUARDANDO_INICIO` → redefine `estadoAtual = ESTADO_JOGADA`, bloqueando a tecla `T`/botão para a próxima rodada. Achados **MÉDIOS**: indicador/borda únicos por cartão (P2 sobrescreve a atribuição de P1) e `ajuda.html:63-64` omite a vez alternada que `README.md:72` declara. **BAIXOS**: `DANO_BASE` importado sem uso, `botaoIniciar.disabled` não reabilitado em `encerrarPartida()`, re-registro livre da própria jogada.
- **Correção mínima exigida (não aplicada — rodadas esgotadas):** `if (idContagem !== null) { clearInterval(idContagem); idContagem = null; }` em `irParaSelecaoEfeitos()` + guarda `if (estadoAtual !== ESTADO_CONTAGEM_3S) return;` no `onFim`; indicadores por jogador no cartão; alinhar `ajuda.html:63-64` a `README.md:72`.

## Situação

BLOQUEADA — tentativa 1 · Revisor APROVADO; Crítico BLOQUEADO (timer órfão → re-sorteio/quebra de estado, falha crítica no fluxo normal); rodadas 2/2 esgotadas; HEAD `da4f8fe`, stage vazio, 47/47; aguarda decisão do usuário para retomada.
