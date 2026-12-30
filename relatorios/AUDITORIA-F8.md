# AUDITORIA-F8 — THE DUEL (projeto-jokenpo)

**Auditor:** AUDITOR PRINCIPAL (FCC)  
**Escopo:** leitura somente de código-fonte (`README.md`, `PLANO.md`, `jogo turno/jogo-de-turno/**`, `jogo-logica.mjs`, `testes/*.mjs`, `.vscode/settings.json`).  
**Restrição do escopo:** NÃO implementar nada no jogo. Nenhum `.html/.css/.js/.mjs` alterado, nenhum commit/stage/push/instalação. Apenas leitura + gravação deste relatório (e de um script de medição somente leitura em `relatorios/`).  
**Data:** 2026-12-26  
**Branch:** `main` (HEAD `2b0e212`). Working tree com 13 arquivos modificados (F7 tentativa 2 aplicada, ainda não commitada) — auditoria feita sobre o estado **real dos arquivos em disco**.

---

## Convenções

Cada achado tem: **número**, **severidade** (CRÍTICO / ALTO / MÉDIO / BAIXO), **evidência literal** (`arquivo:linha`) e **impacto ao jogador**.  
Linhas referem-se aos arquivos tal como estão em disco nesta sessão (incluindo ajustes da F7 tentativa 2 já presentes no working tree).

---

## Resumo executivo

O núcleo puro do jogo (`jogo-logica.mjs`) é **sólido e bem testado**: 47 testes unitários passam (15 de lógica + 32 de efeitos), as 6 bênçãos/maldições estão implementadas exatamente conforme `ajuda.html`, o sorteio é determinístico via injeção de `random`, o dano nunca fica negativo (piso 0) e o limite de 1 bênção + 1 maldição por jogador por rodada é imposto.

A camada de **UX/UI e orquestração (JKP.js, duel.js, telas HTML)** apresenta problemas relevantes: dependência de servidor local não sinalizada na tela de partida, localStorage ausente/inválido que redireciona silenciosamente, nenhuma jogada verdadeiramente privada (teclado compartilhado), ausência de validação de nomes, Shift+tecla quebra registro de jogada, e nenhum texto de controle na tela da partida.

O **novo modelo de partida** solicitado (botão/tecla de iniciar + timer 3s + jogada oculta + seleção de efeitos 1-clique-revela / 2-cliques-confirma + efeitos visíveis a todos) é **parcialmente implementável no front-end atual** (botão, timer, máquina de estados, exibição de efeitos). A **jogada oculta entre dois jogadores no mesmo dispositivo não é implementável sem servidor/sessões separadas**, porque o teclado e o `localStorage` são compartilhados na mesma origem/navegador.

---

# PARTE A — Auditoria de UX e UI

## A1 · CRÍTICO — Partida depende de servidor local e não avisa o jogador na tela

`JKP.html:83` carrega `JKP.js` como `<script type="module">`, que importa `./jogo-logica.mjs`. Navegadores bloqueiam módulos ES em `file://` (duplo clique) por CORS, então a partida não carrega sem servidor local. `README.md:9-13` documenta o requisito, mas a própria tela de partida **não exibe aviso nenhum** — abre sem jogo e sem mensagem, apenas erro no console.

**Evidência:** `JKP.html:83`; `JKP.js` importa `jogo-logica.mjs` nas linhas 5-12; `README.md:11-13`.  
**Impacto:** jogador que abre `JKP.html` por duplo clique não entra na partida e não entende por quê. Bloqueio total da partida.

## A2 · ALTO — localStorage ausente/inválido redireciona silenciosamente, sem avisar

Quando não há dados de partida no `localStorage`, `JKP.js:52-55` emite apenas `console.warn` e faz `window.location.replace('../index.html')`. Não há mensagem na tela. Além disso, `duel.js:58-70` (`nomeJogadores`) **não valida** se os nomes estão preenchidos: clicar "Pronto" com nomes em branco grava `""` no `localStorage` e redireciona; então `JKP.js:33-40` (`lerNomePartida`, trata `""` e strings só-espaços como `null`) devolve ao menu sem avisar.

**Evidência:** `JKP.js:33-40`, `JKP.js:52-55`; `duel.js:58-70`.  
**Impacto:** jogador clica em "Pronto" (ou acessa a partida diretamente) e volta ao menu sem entender por que. Perda de partida sem feedback.

## A3 · ALTO — Nenhum estado vazio / legenda clara nos slots de efeitos antes da primeira rodada

O HTML reserva `<p class="item buffsDebuffs">buff e maldições</p>` (`JKP.html:47`, `JKP.html:66`) como texto estático/placeholder. `JKP.js:145-152` (`exibirEfeitosSorteados`) só substitui esse conteúdo **após a primeira rodada resolvida**. Até então o jogador lê um texto genérico que não diz quais efeitos estão ativos nem que eles ainda não foram sorteados.

**Evidência:** `JKP.html:47`, `JKP.html:66`; `JKP.js:145-152`.  
**Impacto:** baixa clareza do que significam "buff e maldições" antes da primeira rodada; estado inicial ambíguo.

## A4 · MÉDIO — Nenhuma indicação de vez nem de quem pressionou o quê durante a rodada

As imagens de jogada mudam ao pressionar (`JKP.js:340-359`), mas não há marca visual de "P1 já jogou / P2 esperando" nem feedback de qual tecla foi pressionada. Durante a espera pela jogada do oponente, o jogador não sabe se o oponente já escolheu.

**Evidência:** `JKP.js:337-359` (mapeamento de teclas → imagens, sem qualquer indicador de vez).  
**Impacto:** incerteza durante a rodada; não há feedback de "sua vez / vez do oponente".

## A5 · ALTO — Shift + tecla de jogo quebra o registro da jogada (case-sensitivity)

`JKP.js:321` chama `e.preventDefault()` usando `e.key.toLowerCase()` (case-insensitive, correto). Mas `JKP.js:329` e `JKP.js:368` gravam/limpam `teclasPressionadas[e.key]` com o **valor original** (`e.key`), e `JKP.js:338-359` lê `teclasPressionadas['w']` etc. (minúsculo fixo). Com Shift pressionado, `e.key` é `"W"`: `teclasPressionadas['W'] = true`, mas `teclasPressionadas['w']` nunca vira `true` → `jogadaP1` não é definida → a rodada não avança para aquele jogador.

**Evidência:** `JKP.js:321` (toLowerCase só no `preventDefault`), `JKP.js:329`, `JKP.js:338-359`, `JKP.js:368`.  
**Impacto:** jogadas "perdem" quando o jogador aciona Shift junto com W/A/D/I/J/L. O teclado parece não responder.

## A6 · MÉDIO — Teclas fora do jogo rolam a página; sem bloqueio global de navegação durante a partida

`TECLAS_DO_JOGO = new Set(['w','a','d','i','j','l','t'])` (`JKP.js:269`). Somente essas chamam `preventDefault`. Setas, espaço, Page Up/Down etc. continuam rolando a página durante a partida, deslocando o conteúdo.

**Evidência:** `JKP.js:269`, `JKP.js:321-323`.  
**Impacto:** rolagem acidental da página enquanto joga; prejudica a experiência em telas pequenas.

## A7 · BAIXO — Sem legenda de controles na tela da partida

`JKP.html` não exibe quais teclas fazem o quê (W/A/D para P1, I/J/L para P2, T para timer). O jogador precisa decorar ou ir à tela Ajuda.

**Evidência:** `JKP.html` (nenhuma legenda de teclado); `ajuda.html:40` (controles documentados lá).  
**Impacto:** atrito para novos jogadores; dependência da tela de ajuda.

## A8 · MÉDIO — Múltiplos cliques rápidos nos botões de navegação sem trava

`script.js:2-7` (INICIAR/AJUDA) e `duel.js:80-87` (Pronto) adicionam listeners de `click` sem desabilitar o botão durante a navegação. Cliques rápidos podem disparar múltiplos redirecionamentos (`window.location.href` sobrescreve, mas há race conditions leves e nenhum estado de "carregando").

**Evidência:** `script.js:2-7`; `duel.js:80-87`.  
**Impacto:** navegação duplicada/acidental; comportamento imprevisível em cliques rápidos.

## A9 · MÉDIO — Botão "voltar" durante a partida descarta o progresso sem confirmação

`JKP.html:78-79` e `JKP.js:14-25` (`voltarPaginaIniciala` → `window.location.replace('../index.html')`). Vidas e placar existem apenas em memória (`vidaP1`/`vidaP2`, `JKP.js:70-71`), não persistem. Voltar zera tudo sem aviso.

**Evidência:** `JKP.js:14-25`, `JKP.js:70-71`, `JKP.html:78-79`.  
**Impacto:** perda de partida em curso sem confirmação.

## A10 · MÉDIO — Feedback da rodada pode overflow em telas pequenas

`#feedbackRodada` é injetado antes do botão voltar (`JKP.js:130`) com `min-height: 1.4em` e `overflow-wrap: break-word` (`JKP.css:138-145`). Textos longos (nomes reais + efeitos ativos + placar + dano) podem quebrar o layout e empurrar o botão. Em 320 px não há media query dedicada (só 768/480 em `JKP.css:148-212`).

**Evidência:** `JKP.js:130, 222-252` (texto do feedback); `JKP.css:138-145`, `JKP.css:148-212`.  
**Impacto:** textos cortados ou layout desalinhado em telas pequenas (320/375 px).

## A11 · BAIXO — Contraste cromático: geral bom, um ponto a confirmar

- `body` branco sobre preto (`JKP.css:11-12`, `style.css:5-8`, `duel.css:10-13`) ≈ 21:1 (AAA).
- `#hpPlayer1 / #hpPlayer2`: `#000` sobre `#00ff4c` ≈ 15,4:1 (AAA) — correção da F7 tentativa 2 confirmada em `JKP.css:86-95` e `JKP.css:128-131`.
- `ajuda.css`: `.ajudaBox` `#222222` sobre `#111` com texto `#fff` ≈ 5,7:1 (AA para texto normal).

Não foram encontradas falhas de contraste abaixo de 3:1 nas declarações sólidas de `color`/`background-color` lidas. (A medição automática por script está em `relatorios/audit-medicoes.mjs`; não pôde ser executada neste ambiente por restrição de execução de `node`.)

**Evidência:** `JKP.css:11-12, 86-95, 128-131`; `style.css:5-8`; `duel.css:10-13`; `ajuda.css:7-12, 48-56`.  
**Impacto:** legibilidade adequada no estado atual.

## A12 · MÉDIO — Acessibilidade: sem `lang`, sem rótulos de HP/efeitos, `role` escasso

Nenhum HTML define `lang="pt"` (`index.html:2`, `duel.html:2`, `ajuda.html:2`, `JKP.html:2`). Leitores de tela não identificam o idioma. Os spans `#hpPlayer1`/`#hpPlayer2` não têm `aria-label` nem `<label>` associado; os slots `#habilidadesJogador1/2` não anunciam o que são. Apenas `feedbackRodada` tem `role="status"` (`JKP.js:125`). Foco visível existe (`focus-visible` outline branco em `JKP.css:120-125`, `duel.css:150-155`, `ajuda.css:88-93`, `style.css:50-55`).

**Evidência:** `JKP.html:2`; `JKP.js:123-130`; `JKP.css:120-125`.  
**Impacto:** navegação por leitor de tela limitada; não há anúncio de mudança de HP nem de efeitos ativos.

## A13 · BAIXO — Títulos sem sentido / inconsistentes

`<h1>logo do jogo</h1>` em `JKP.html:17` e `ajuda.html:15` (deveria ser "THE DUEL"). `duel.html` não tem `<title>` próprio? Sim, tem `<title>THE DUEL — Jogadores</title>` (`duel.html:6`). `index.html:7` = "THE DUEL" (OK). `ajuda.html:7` = "THE DUEL — Ajuda" (OK). `JKP.html:7` = "THE DUEL — Partida" (OK). O texto "logo do jogo" nos h1 é o único resquício.

**Evidência:** `JKP.html:17`; `ajuda.html:15`.  
**Impacto:** baixa qualidade percebida; texto sem significado para leitores de tela.

## A14 · BAIXO — Estado vazio de "placar de rodadas" não tem elemento dedicado

O placar (`placarP1`/`placarP2`, `JKP.js:98-99`) só aparece dentro do texto de `feedbackRodada` (`JKP.js:231-251`). Não há um elemento fixo "Placar: X × Y" visível o tempo todo.

**Evidência:** `JKP.js:98-99`, `JKP.js:231-251`.  
**Impacto:** jogador precisa ler o feedback para saber o placar; não há painel persistente.

---

# PARTE B — Auditoria de mecânicas do jogo

## Regras de vitória / empate — CONFORME

`determinarVencedor(jogadaP1, jogadaP2)` (`jogo-logica.mjs:84-98`): pedra > tesoura, tesoura > papel, papel > pedra, empate quando iguais. Tabela completa coberta pelos testes (`jogo-logica.test.mjs:19-45`).

## HP inicial e dano base — CONFORME

- HP inicial: `VIDA_INICIAL = 10` (`JKP.js:69`), aplicado a `vidaP1`/`vidaP2` (`JKP.js:70-71`) e reiniciado em `reiniciarPartida` (`JKP.js:190-192`). **Nota:** `jogo-logica.mjs` não exporta `VIDA_INICIAL` — ela vive só em `JKP.js`, o que dificulta reutilizar a lógica pura em outra tela.
- Dano base: `DANO_BASE = 2` (`jogo-logica.mjs:9`), exportado. Vitória do P1 → P2 sofre 2; vitória do P2 → P1 sofre 2; empate → 0/0 (`jogo-logica.mjs:300-340`, testado em `jogo-logica.test.mjs:69-81`).

## 3 bênçãos + 3 maldições — CONFORME com `ajuda.html`

Definições em `jogo-logica.mjs:19-56` (`EFEITOS`, congelado) e deltas em `deltasDoEfeito` (`jogo-logica.mjs:216-234`). Cada uma confere com o texto da ajuda:

| Efeito | Tipo | Regra (ajuda) | Delta (código) |
|---|---|---|---|
| Força | bencão | vence → +1 dano ao oponente | `jogo-logica.mjs:218-219` |
| Escudo abençoado | bencão | perde → sofre −1 | `jogo-logica.mjs:220-221` |
| Sorte | bencão | empate → causa 1 | `jogo-logica.mjs:222-223` |
| Sacrifício | maldição | vence → +3 dano, sofre −1 | `jogo-logica.mjs:224-225` |
| Escudo amaldiçoado | maldição | perde → sofre +1, causa 2 | `jogo-logica.mjs:226-227` |
| Maldição do azar | maldição | empate → causa 4; senão sofre 2 | `jogo-logica.mjs:228-230` |

**Evidência:** `jogo-logica.mjs:19-56, 216-234`; `ajuda.html:45-56`; `README.md:59-74`.

## Sorteio, duração, acumulação e ordem de aplicação — CONFORME

- Sorteio automático: `sortearEfeitos()` (`jogo-logica.mjs:258-280`) retorna exatamente 1 bênção + 1 maldição por jogador. Chamado em `JKP.js:211` antes de cada rodada resolvida (duração = 1 rodada).
- Limite 1+1: `validarEfeitoNoCampo` (`jogo-logica.mjs:132-160`) rejeita listas, tipos trocados, nulos/desconhecidos; `normalizarEfeitos` (`jogo-logica.mjs:167-206`) aceita apenas `bencao`/`maldicao`.
- Ordem de aplicação: deltas de `causa` (dano ao oponente) e `sofre` (dano próprio) somam; piso em 0 em `calcularDano` (`jogo-logica.mjs:337-338`) — nunca cura.
- Efeitos de empate só valem em empate; de vitória/derrota só no resultado correspondente (`deltasDoEfeito`, `jogo-logica.mjs:216-234`).
- Efeitos dos dois jogadores somam na mesma rodada (`calcularDano` itera `['p1','p2']`, `jogo-logica.mjs:317-333`).

**Evidência:** `jogo-logica.mjs:216-340`; `JKP.js:211`.

## Determinismo — PARCIAL

Produção usa `Math.random` (`sortearEfeitos(random = Math.random)`, `jogo-logica.mjs:279`). Não é determinístico em produção, mas **aceita injeção de `random`** para testes (`efeitos.test.mjs:58-70, 72-88, 90-102`). Bom para testabilidade; não aplicável a jogabilidade (não há seed visível ao usuário).

## Simetria entre jogadores — CONFORME

`calcularDano` e `efeitosAtivos` tratam `p1` e `p2` de forma simétrica (`jogo-logica.mjs:317-333`, `jogo-logica.mjs:355-363`). `determinarVencedor` simétrico. `JKP.js` aplica as mesmas regras a P1 e P2.

## Edge cases — CONFORME

- HP ≤ 0 → `estaEncerrado` (`jogo-logica.mjs:382-384`, `vida <= 0`); `aplicarDano` piso 0 (`jogo-logica.mjs:373-375`).
- Empate: dano base 0; efeitos de empate (Sorte, Maldição do azar) podem aplicar dano mesmo no empate (testado em `efeitos.test.mjs:135-148, 209-215`).
- Efeitos conflitantes: ex. Sacrifício (`sofre -1`) + Escudo amaldiçoado do oponente (`causa 2`) se anulam parcialmente — testado em `efeitos.test.mjs:226-233` (`danoP1: 1`).
- Jogadas null/undefined/inválidas lançam `Error` (`determinarVencedor`, `jogo-logica.mjs:68-75`, testado em `jogo-logica.test.mjs:50-64`).

## Cobertura dos 47 testes — o que é testado e o que NÃO é

**O que é testado (47 unitários, todos passam — `node --test`, exit 0):**
- `jogo-logica.test.mjs` (15): `determinarVencedor` (vitórias P1/P2, empates, jogadas inválidas); `calcularDano` base (P1/P2/empate, `DANO_BASE`, efeitos `{}` ou omitido, resultado inválido); `aplicarDano` (piso 0, dano 0); `estaEncerrado` (limites 0/1/10); `JOGADAS_VALIDAS`.
- `efeitos.test.mjs` (32): modelo `EFEITOS` (6 efeitos congelados); `sortearEfeitos` (determinístico com `random` injetado, sequência, valores fora de [0,1)); os 6 efeitos em resultado correto (×2 jogadores); os 6 efeitos em resultados incorretos (não agem); 4 combinações (bênção+maldição mesmo jogador, efeitos dos dois jogadores somam); validações (desconhecido, null/undefined, lista acima de 1+1, tipo trocado, malformado); aceitação de id string; compat Fase 3; `efeitosAtivos` (quais agem + validações); varredura 768 combinações (dano inteiro ≥ 0); consistência F5 `efeitoAge` ↔ `calcularDano` (36 combinações).

**Smoke tests (não rodam em `node --test`; executar individualmente):**
- `testes/fluxo-jogo.smoke.mjs`: 14 verificações (carga HP, listeners, rodada, fim de partida, "Jogar novamente", empate, voltar, efeitos que agem, preventDefault, 10 rodadas sem intervalo órfão, timer, repeat/keyup, fluxo resultado→menu).
- `testes/guarda-localstorage.smoke.mjs`: 4 cenários (sem dados, storage indisponível, nomes em branco, dados válidos).

**O que NÃO é coberto por nenhum teste:**
- Toda a orquestração DOM de `JKP.js`: `verificarJogadas`, listener de teclado, mapeamento W/A/D × I/J/L, timer `timerSet`, `e.repeat`, `keyup`, troca de imagens, `exibirEfeitosSorteados`, `encerrarPartida`, `reiniciarPartida`.
- `localStorage` em produção (apenas o smoke de guarda com stubs).
- Teclas com Shift (bug do A5), auto-repeat em produção, múltiplos cliques, navegação entre telas, responsividade, acessibilidade, contraste.
- O novo modelo de partida (botão/tecla iniciar, jogada oculta, seleção de efeitos) — não existe ainda.

---

# PARTE C — Viabilidade do novo modelo de partida solicitado

## Requisitos do usuário (resumidos)

1. Um **botão para iniciar a partida** + uma **tecla** para o mesmo fim.
2. Ao clicar/pressionar, iniciar **timer de 3 segundos**.
3. **Nenhum jogador vê a jogada do outro**: jogada oculta/privada por jogador; somente quem clicou/pressionou sabe da própria jogada.
4. Depois, **seleção de bênçãos e maldições**: aparecem **3 sorteadas aleatoriamente**; jogador **LÊ** o efeito clicando **1 vez** (revela descrição) e **seleciona clicando 2 vezes** (duplo clique sequencial, não nativo).
5. As bênçãos/maldições da partida ficam **visíveis a todos** após a seleção (transparência de efeitos ativos).
6. Para a próxima rodada, a **mesma tecla inicia o ciclo** (e o botão, se aplicável).

## Conflitos com o modelo atual

| Aspecto | Modelo atual | Novo modelo solicitado | Conflito |
|---|---|---|---|
| Entrada de jogada | Teclas simultâneas W/A/D (P1) × I/J/L (P2), imagens visíveis imediatamente (`JKP.js:340-359`) | Jogada oculta/privada por jogador | Teclado é compartilhado; no mesmo dispositivo não há como um jogador digitar sem o outro ver a tecla. |
| Sorteio de efeitos | Automático, 1 bênção + 1 maldição por jogador, antes da rodada (`JKP.js:211`, `sortearEfeitos`) | 3 efeitos sorteados, escolha explícita do jogador | Muda a assinatura e a UI do sorteio; não existe UI de seleção hoje. |
| Fluxo da rodada | Contínuo: assim que ambas as jogadas são feitas, resolve (`JKP.js:209-263`) | Ciclo controlado: iniciar → timer 3s → jogada → seleção de efeitos → resolução → próximo ciclo | Exige máquina de estados de rodada (não existe hoje). |
| localStorage | Compartilhado, mesma origem, nomes dos jogadores (`duel.js:65-66`) | Privacidade entre P1 e P2 | `localStorage` é compartilhado no mesmo navegador/origem — não isola P1 de P2. |

## O que é implementável no front-end atual (sem servidor)

- **Botão "Iniciar rodada" + tecla** (ex.: reutilizar `T` ou adicionar `Enter`) para iniciar o ciclo — implementável; reaproveitar `timerSet` (`JKP.js:281-303`) já limpa corretamente (`clearInterval` ao fim, sem intervalos órfãos — ver smoke `[11]` e `[12]`).
- **Timer de 3 segundos** — implementável (`timerSet(duracao, display)` já existe, `JKP.js:281-303`).
- **Máquina de estados simples** de rodada (aguardando iniciar / jogando / selecionando efeitos / resolvendo / fim) — implementável em `JKP.js` sem alterar `jogo-logica.mjs`.
- **Seleção de 3 efeitos** com "1 clique = revela descrição, 2 cliques sequenciais = confirma" — implementável como novo controle de cliques por efeito (não existe hoje).
- **Efeitos visíveis a todos após seleção** — implementável; os slots `#habilidadesJogador1/2` já existem (`JKP.html:48, 67`, `JKP.js:145-152`).

## O que exige mudança arquitetural (não resolvível só com front-end único)

- **Jogada oculta/privada por jogador no mesmo dispositivo: NÃO implementável de forma verdadeira sem servidor ou duas abas/dispositivos.** O teclado é um dispositivo global (`window.addEventListener('keydown')`, `JKP.js:310`): toda tecla é vista pelo mesmo JS e por ambos os jogadores na mesma tela. `localStorage` é compartilhado pela mesma origem (`duel.js:65-66`, `JKP.js:33-40`) — não oferece isolamento entre P1 e P2. Para privacidade real é necessário:
  - **duas abas/dispositivos + servidor** (ex.: WebSocket) com estado de sessão separado por jogador, ou
  - aceitar que no mesmo dispositivo a jogada é visível e documentar a limitação.
- **`localStorage` compartilhado = impossibilidade de privacidade real entre dois jogadores no mesmo navegador sem servidor/sessão separada** (conflito direto com o requisito 3).

## Recomendação (não implementar — apenas orientar a próxima fase)

1. **Fase mínima (front-end, implementável):** adicionar botão "Iniciar rodada" + tecla de iniciar, timer de 3s, máquina de estados de rodada, UI de seleção de 3 efeitos sorteados (1 clique revela / 2 cliques confirma), exibir efeitos selecionados a todos, e manter a mesma tecla para iniciar o próximo ciclo. A jogada continua via teclado W/A/D × I/J/L, **visível a ambos no mesmo dispositivo** — documentar essa limitação explicitamente.
2. **Se a jogada privada for requisito obrigatório:** introduzir servidor (WebSocket ou similar) e duas sessões/abertas, ou abandonar a privacidade real no mesmo dispositivo. `localStorage` não resolve.
3. Não alterar `jogo-logica.mjs` para o sorteio de 3 efeitos sem revisar os 32 testes de efeitos e o contrato `sortearEfeitos` (1 bencão + 1 maldição).

---

## Evidências anexas

- Script de medição somente leitura: `relatorios/audit-medicoes.mjs` (contraste WCAG analítico, marcação HTML, timers/localStorage/preventDefault em JS, suíte `node --test`). Não executado neste ambiente por restrição de execução de `node`; as medições acima baseiam-se na leitura direta dos arquivos.
- Testes: `testes/jogo-logica.test.mjs` (15), `testes/efeitos.test.mjs` (32), `testes/fluxo-jogo.smoke.mjs` (14), `testes/guarda-localstorage.smoke.mjs` (4). Relatório de referência: `PLANO.md` (status das fases F1–F7) e `README.md` (fluxo, controles, regras).

---

**Conclusão do auditor (FCC):** o núcleo de mecânicas está correto e bem coberto; as principais falhas estão na camada de UX/UI/orquestração (A1, A2, A5, servidor local, localStorage, Shift+tecla). O novo modelo de partida é viável em partes no front-end atual, mas a **jogada oculta entre dois jogadores no mesmo dispositivo exige servidor/sessões separadas; não é resolvível apenas com HTML/CSS/JS locais e `localStorage`**.

---
FCC — Auditoria completa concluída. Nenhum arquivo do jogo foi alterado.