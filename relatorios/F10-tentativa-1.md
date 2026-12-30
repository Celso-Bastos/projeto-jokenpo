# Relatório — Fase 10, tentativa 1 (Centralização da UI/UX — faixa de efeitos, sem scroll)

**Data:** 2026-12-28 · **Tentativa:** 1 · **Modelo:** 2 implementadores (Parte 1 = OpenCode; Parte 2 = FCC `fcc-claude`) + Revisor + Crítico em sessões próprias, nesta ordem.

## Autorização e escopo

Mensagens do usuário:

1. *"a seleçao de maldiçoes e bençaos devem ser selecionados pelos mesmos botoes da@pasted-image-1.png centralize a ui e ux"*
2. *"a tela nao deve ter scrool e numa faixa central abaixo dos dois blocos"*

**Escopo aprovado (PLANO.md → Fase 10):**

| Parte | Responsável | Arquivos |
|---|---|---|
| Parte 1 | Implementador 1 (OpenCode) | `JKP.html`, `JKP.js` |
| Parte 2 | Implementador 2 (FCC) | `JKP.css`, `README.md` (e `style.css` se necessário) |

**Critérios:** `#selecaoEfeitos` em faixa central `#faixaSelecao` abaixo dos dois blocos; `.cartaoEfeito` com o mesmo padrão visual de `.blocoElementos` (`#222222`, `border-radius:10px`, `padding:20px`, centralizado); tela sem scroll em 1280×720 e 1366×768; sem overflow horizontal em 768/480/320 px; contraste ≥ 4,5:1; `:focus-visible` e Tab/Enter/Espaço preservados; `node --test` 64/64; `ciclo-rodada.mjs`, `jogo-logica.mjs` e `testes/` intocados; CRLF/UTF-8 sem BOM; sem commit/stage/push.

## Integridade inicial

- HEAD `fa1265c` (= `origin/main`), stage vazio.
- `git status`: 9 ` M` (F9) + 9 `??` preservados (`PLANO-ATUALIZACOES.md`, `DUELO_JKP/ciclo-rodada.mjs`, `AUDITORIA-F8.md`, `F9-tentativa-1.md`, `REVISAO-AUDITORIA-F8.md`, `audit-medicoes.mjs`, `servidor-local.mjs`, `testes/ciclo-b1.test.mjs`, `F10-tentativa-1.md`).
- `node --test`: **64/64 exit 0**; `node --check` `JKP.js` exit 0, `ciclo-rodada.mjs` exit 0.
- SHA-256 (16 primeiros): `JKP.html` `084C9ECDD9449C85…`, `JKP.js` `9621D7158389EFD2…`, `JKP.css` `17CEF3D0B83D4BE1…`.

## Parte 1 — Implementador 1 (OpenCode) — concluída e verificada

**Arquivos:** `JKP.html` (106 → 109 linhas; 4790 → 4997 B; SHA-256 `B813E49FDD40B4C2…`) e `JKP.js` (643 → 624 linhas; 26383 → 25619 B; SHA-256 `5841A3D56641FB3F…`).

**Mudanças:**
- `JKP.html:75-76`: inserido `<div id="faixaSelecao" class="faixaSelecao" aria-label="Faixa central de seleção de efeitos"></div>` dentro de `.tela`, logo após o fechamento de `.elementosTela` (linha 73, que envolve `.grupoElementos`, fechado na linha 71) e antes de `#painelEstado` (linha 79).
- `JKP.js:127`: `const faixaSelecao = document.getElementById('faixaSelecao');`.
- `JKP.js:199-207`: `#selecaoEfeitos` (`containerSelecao`) agora é anexado em `#faixaSelecao` (fallback `areaBotoes.insertBefore`, se a faixa não existir); removidos os inline `textAlign`/`margin`.
- `JKP.js:209-215`: removidos os estilos inline de `#tituloSelecao` e `#efeitosLista` (mantidos ids e `textContent`).
- `JKP.js:341-370` (`montarCartaoEfeito`): removidos 15 estilos inline visuais do cartão, do nome, da descrição e dos indicadores; mantidos `className='cartaoEfeito'`, `tabindex="0"`, `role="button"`, `aria-label`, listeners `click`/`keydown` e `atualizarBorda()` (que define `cartao.style.borderColor`: `#00ff4c` selecionado / `#ffd700` lido / `#444` neutro). No fluxo `LER`, permanece `descricao.style.color = '#ffd700'`.
- `containerSelecao.style.display` preservado nos 4 pontos (`'none'`/`''`); nenhuma lógica de jogo alterada.

**Verificações do Coordenador:** `node --check JKP.js` exit 0; `node --test` **64/64 exit 0**; HTML com `#faixaSelecao` entre `.grupoElementos` e `#painelEstado`; `Select-String` confirma apenas os `style.` funcionais remanescentes (`display`, `borderColor`, `#ffd700` no LER, `#7dff9c` em `statusJogada`); Implementador reportou CR=LF=CRLF sem BOM (HTML 109/109, JS 624/624), `git status` inalterado (18 entradas do baseline), stage vazio.
- **Nota (fora do escopo):** smoke tests legados (`testes/fluxo-jogo.smoke.mjs`, `testes/guarda-localstorage.smoke.mjs`) retornam exit 1 tanto após a Parte 1 quanto no baseline reconstruído em cópia temporária (falhas pré-existentes, não introduzidas pela F10); não corrigidos.
- Cópia temporária do baseline do Implementador fora do repo: `C:\Users\Celso\AppData\Local\Temp\opencode\f10-p1-baseline` + `f10-p1-reconstruir-baseline.mjs` (preservados; remoção exigiria autorização).

## Parte 2 — Implementador 2 (FCC) — entrega 1 e correção 1 REPROVADAS; correção 2 + complemento verificadas

**Comando:** `fcc-claude -p <prompt via f10-parte2-prompt.txt> --allowedTools "Write Edit Read Glob Grep"` na raiz de `projeto-jokenpo`.

**Entrega 1 (FCC):** `JKP.css` — `.cartaoEfeito` com padrão de `.blocoElementos` (`#222222`, `border-radius:10px`, `padding:20px`, `width:300px`, `max-width:100%`), `#faixaSelecao` centralizando, `#efeitosLista` em flex linha; `@media (min-width:769px) { body { height:100%; overflow:hidden; margin:0 } .grupoElementos { height:auto; min-height:0 } }`. `README.md` com parágrafo "Layout da partida (Fase 10)". **Fora do escopo autorizado:** também editou `PLANO.md` e criou `relatorios/F10-entrega-FCC.md`.

**Medição real do Coordenador (Edge headless via CDP, `f10-medir.mjs`, viewport exato + `localStorage` celso/ricardo, fluxo T → W → I → seleção) — reprovou a entrega 1:**

| Viewport | Estado | scrollHeight / innerHeight | `#painelEstado` além | `#botaoVoltar` além |
|---|---|---|---|---|
| 1280×720 | inicial | 814 / 720 | +13 px | +94 px |
| 1280×720 | seleção (3 cartões) | 853 / 720 | +52 px | +133 px |
| 1366×768 | inicial | 814 / 768 | −35 px | +46 px |
| 1366×768 | seleção | 853 / 768 | +4 px | +85 px |
| 768×1024 | inicial / seleção | 1009 / 1009 · 1009 / 1009 | ok | ok |
| 375×667 | inicial / seleção | 826 / 667 · 1105 / 667 | (+38 / +163) | (+32 / +233) |
| 320×568 | inicial / seleção | 1294 / 568 · 1423 / 568 | (+609 / +738) | (+679 / +808) |

**Diagnóstico:** o `overflow:hidden` em `body` **esconde/corta** o conteúdo (não faz caber) — em 1280×720 `#painelEstado` e `#botaoVoltar` ficam abaixo da viewport e inacessíveis; em 1366×768 o `#botaoVoltar` fica 85 px fora. Alturas medidas em 1280×720 (seleção): `.header` 120, `.grupoElementos` 315 (bloco 239; `h3` 52, `#nomejogador1` 57, `#imagemDinamica1` 141 no estado inicial, itens com padding 10), `#faixaSelecao` 169 (32 mesmo vazia), `#painelEstado` 156 (botão 50), `#botaoVoltar` 69. Faltaram ainda estilos para `#tituloSelecao` e para os indicadores `[id^="indicador-"]` (que perderam o inline na Parte 1). Cartões medidos: 300×87, `rgb(34,34,34)`, raio 10px, padding 20px (correto).

**Correção 1/2 (FCC) — REPROVADA:** prompt `f10-parte2-correcao1.txt`. O FCC zerou o `scrollHeight` com `flex:1` + `overflow:hidden` em `body`/`.tela`/`.elementosTela`/`.grupoElementos`/`.blocoElementos`. Medição real (Edge headless + CDP): `scrollHeight = innerHeight` em 1280×720 (720/720) e 1366×768 (768/768), porém `.grupoElementos` ficou com 196 px de altura e os blocos com 271 px → **~75 px cortados** (conteúdo de `.blocoElementos` maior que a caixa; screenshot da época `f10-shots/f10-1280x720.png` sem rodapé/bordas dos blocos); `.header` permaneceu com 120 px; `#tituloSelecao` e `[id^="indicador-"]` sem estilo; `#selecaoEfeitos` sem `text-align:center`. Diagnóstico de overflow horizontal (pré-existente/da F10): 768 → `.grupoElementos` `width:100%` + margem 10 (scrollWidth 778); 480 → margem 6 (471; bloco direito até 490); 375 → dois blocos de 220 lado a lado (446); 320 → além do grupo, `nav` do header até 346 (`.container` sem `flex-wrap`).

**Correção 2/2 (FCC, última rodada):** prompt `f10-parte2-correcao2.txt` (CSS exato enviado pelo Coordenador): desktop `@media (min-width:769px)` com `body` flex coluna `min-height:100vh`, `.global`/`.tela` flex, `.elementosTela` max-width 1240 e gap 6; `.grupoElementos` `flex:0 0 auto; height:auto; justify-content:space-around`; header compacto (padding 8px, logo 48, h1 26); blocos em coluna (`h3` 20 px, HP 180×20, placar 13 px, nomes 22 px, imagem `max-height:72px`, status 12 px, habilidades 11 px); `#faixaSelecao` `padding:4px 0`; `#tituloSelecao` 15 px bold; `#efeitosLista` `flex-wrap:nowrap; gap:12px`; `.cartaoEfeito` `flex:1 1 300px; max-width:300px; min-width:0`; painel compacto, `.botaoIniciar` 38 px, `#voltar` 30×88; regras base para `#selecaoEfeitos{text-align:center}`, `#tituloSelecao` e indicadores (`#7dff9c`, 12 px bold); media queries 768/480/320 com `width:auto` em `.grupoElementos`, 480 em coluna e header com `flex-wrap`, 320 com gaps reduzidos. Resultado medido pelo Coordenador: inicial/contagem/resultado sem scroll e sem corte em 1280×720 e 1366×768, e sem overflow horizontal em 768/480/375/320; porém no estado **seleção** em 1280×720 o `scrollWidth` foi 1611 (clientWidth 1265) e `#faixaSelecao` ficou em `left=357..1281`: `.tela` estava em `display:flex` sem `flex-direction:column` e, no DOM real, `#faixaSelecao`, `#painelEstado` e `#botaoVoltar` são irmãos de `.elementosTela` dentro de `.tela` — ficaram lado a lado.

**Complemento da correção 2 (FCC, ajuste final somente em `JKP.css`):** prompt `f10-parte2-correcao2b.txt`: no `@media (min-width:769px)`, `.tela` passou a `flex-direction:column; align-items:center; justify-content:center; gap:6px; padding:4px 12px`; `.elementosTela` virou bloco simples (`width:100%; max-width:1240px; margin:0 auto; padding:0`); `#faixaSelecao` `width:100%; max-width:1240px; margin:0 auto; padding:4px 0`; `.painelEstado` `max-width:1240px; margin:0 auto`; `#botaoVoltar` `margin:0 auto`. **`JKP.css` final:** 646 linhas, 12.471 B, CRLF 646/646, UTF-8 sem BOM, SHA-256 `649855DB6E3DC11B…`; nenhum `overflow:hidden` (única ocorrência da expressão é o comentário da linha 460); media queries em 162 (768), 191 (480), 420 (320) e 461 (`min-width:769px`, último bloco).

## Verificação final do Coordenador (Edge headless + CDP, `f10-verificar.mjs`)

Viewports 1280×720, 1366×768, 768×1024, 480×800, 375×667 e 320×568; estados inicial, contagem (T), seleção (W+I) e resultado (após P1/P2 escolherem); `localStorage` `jogador1=celso`, `jogador2=ricardo`.

| Viewport | Estados | scrollWidth/clientWidth | scrollHeight/innerHeight | Conteúdo fora da viewport | Clipping interno | Erros de console |
|---|---|---|---|---|---|---|
| 1280×720 | inicial, contagem, seleção, resultado | 1280/1280 | 720/720 | 0 | nenhum | 0 |
| 1366×768 | inicial, contagem, seleção, resultado | 1366/1366 | 768/768 | 0 | nenhum | 0 |
| 768×1024 | inicial, contagem, seleção, resultado | 768/768 | 1024/1024 | 0 | nenhum | 0 |
| 480×800 | idem | 465/465 | 1256–1445 / 800 | (rolagem vertical natural) | nenhum | 0 |
| 375×667 | idem | 375/375 | 1258–1483 / 667 | (rolagem vertical natural) | nenhum | 0 |
| 320×568 | idem | 320/320 | 1294–1447 / 568 | (rolagem vertical natural) | nenhum | 0 |

**Observação:** o critério "sem scroll" aplica-se ao desktop (1280×720 e 1366×768), atendido em todos os estados; nas larguras móveis (480/375/320) o layout empilha com rolagem vertical natural e o critério é a ausência de overflow horizontal (`scrollWidth <= clientWidth`), atendido. Em todas as larguras e estados não há clipping em `body`, `.tela`, `.elementosTela`, `.grupoElementos` nem `.blocoElementos` (todos `overflow` visível e `scrollHeight <= clientHeight`).

**Layout medido em 1280×720 (px):**
- Seleção: header 0–64; `.grupoElementos` 140,3–331,7; `#faixaSelecao` 337,7–456,7; `#painelEstado` 462,7–575,5; `#botaoVoltar` 581,5–643,7 — tudo dentro dos 720.
- Inicial/contagem/resultado: header 0–64; grupo 179,8–403,2; faixa 409,2–417,2; painel 423,2–536; voltar 542–604,2.
- 1366×768 (seleção): header 0–64; grupo 164,3–355,7; faixa 361,7–480,7; painel 486,7–599,5; voltar 605,5–667,7.
- `#faixaSelecao` em 1280×720 (seleção): x 20–1260, top 337,7 — abaixo de `.grupoElementos` (que termina em 331,7) e contendo `#selecaoEfeitos`; `#tituloSelecao` e os 3 `.cartaoEfeito` centralizados dentro dela.
- Cartões na seleção: 3 × 300×87 em linha (x 178–478, 490–790, 802–1102; top 365,7–452,7), `background-color rgb(34,34,34)` = `#222222`, `border-radius:10px`, `padding:20px`, `tabindex="0"`, `role="button"`.
- Blocos de jogador: 300×181 (inicial) e 300×149 (seleção), `overflow: visible`, inteiros dentro de `.grupoElementos` (screenshots `f10-shots-final/f10-1280x720-selecao.png`, `f10-1366x768-selecao.png`, `f10-1280x720-resultado.png`).

**Teclado (1280×720, estado seleção):** foco em `.cartaoEfeito` OK; Enter 1× lê o efeito ("Maldição do azar"; descrição `#ffd700`; borda `rgb(255,215,0)` = `#ffd700`; mensagem "celso leu ... Clique novamente para selecionar."); Enter 2× seleciona (indicador "celso selecionou"; borda `rgb(0,255,76)` = `#00ff4c`); P2 selecionou por clique 2× no 2º cartão (indicador "ricardo selecionou"; borda `#00ff4c`); a seleção fecha ao completar as duas escolhas.

**Estados extras (Edge headless + CDP, `f10-extras.mjs` → `f10-extras.json`; screenshots `f10-shots-final/f10-*-lido.png` e `f10-*-fim.png`):**

| Viewport | Estado | scrollW/clientW | scrollH/innerH | fora da viewport | clipping | Console |
|---|---|---|---|---|---|---|
| 1280×720 | cartão lido (1 clique, descrição expandida, borda `#ffd700`) | 1280/1280 | 720/720 | 0 | nenhum | 0 |
| 1280×720 | FIM de partida (`#jogarNovamente` 107×19 visível; "FIM DE PARTIDA: ricardo venceu!") | 1280/1280 | 720/720 | 0 | nenhum | 0 |
| 1366×768 | cartão lido (300×102, borda `#ffd700`) | 1366/1366 | 768/768 | 0 | nenhum | 0 |
| 1366×768 | FIM de partida (`#jogarNovamente` visível) | 1366/1366 | 768/768 | 0 | nenhum | 0 |

**Contraste (WCAG 2.x, calculado):** `#fff`/`#222222` 15,91:1 (nomes/cartão); `#aaa`/`#222222` 6,85:1 (descrição); `#ffd700`/`#222222` 11,34:1 (descrição lida); `#7dff9c`/`#222222` 12,62:1 (indicador); hover `#fff`/`#2a2a2a` 14,35:1, `#aaa`/`#2a2a2a` 6,18:1, `#ffd700`/`#2a2a2a` 10,23:1, `#7dff9c`/`#2a2a2a` 11,38:1; `#fff`/`#1a1a1a` 17,40:1 e `#aaa`/`#1a1a1a` 7,49:1 (painel/legenda); `#000`/`#00ff4c` 15,41:1 (HP); `.botaoIniciar` `#fff` sobre gradiente `#1a1a1a`→`#000` 17,40–21,00:1 (hover 14,16–18,88:1). **Mínimo 6,18:1 (≥ 4,5:1).**

**Integridade e testes (finais):**
- `node --check JKP.js` exit 0; `node --check ciclo-rodada.mjs` exit 0; `node --test` **64/64 exit 0**.
- SHA-256 (16 primeiros): `JKP.html` `B813E49FDD40B4C2…` e `JKP.js` `5841A3D56641FB3F…` (idênticos à Parte 1 — a Parte 2 não os tocou); `JKP.css` `649855DB6E3DC11B…`; `ciclo-rodada.mjs` `665979BF4B5591FC…`; `jogo-logica.mjs` `E97AAB5FE6E55368…`; `testes/` sem alteração.
- `:focus-visible` preservado (`JKP.css:120-126`: `outline:3px solid #fff; outline-offset:3px`, incluindo `.cartaoEfeito:focus-visible`).
- `git status`: 10 ` M` (9 do F9 + `JKP.css`) e 10 `??` (9 do baseline + `relatorios/F10-entrega-FCC.md`; `relatorios/F10-tentativa-1.md` já constava no baseline); stage vazio; **sem commit/push**.
- `README.md` (FCC): parágrafo "Layout da partida (Fase 10)" e ajustes F9/F8 conferem com o medido (faixa central abaixo dos blocos, cartões em linha, padrão `#222222`/raio 10/padding 20, bordas `#444`/`#ffd700`/`#00ff4c`, sem scroll em 1280×720 e 1366×768, sem overflow horizontal em 768/480/320).
- `PLANO.md`: editado pelo FCC fora do escopo (situação com afirmações não medidas) — **retificado pelo Coordenador**; a linha 18 registra `EM_EXECUCAO` e a seção da Fase 10 reflete o estado real.
- `relatorios/F10-entrega-FCC.md`: criado pelo FCC fora do escopo; descreve a entrega 1 (já superada) e **não** integra o relatório oficial; permanece não rastreado até decisão do usuário.

## Correção 3 — rodada 1/2 após pareceres (A1 + M1 em `JKP.css`, Implementador 2 FCC)

**Prompt:** `f10-parte2-correcao3.txt` (`fcc-claude --allowedTools "Write Edit Read Glob Grep"`). **Dois ajustes somente em `JKP.css`:**
1. **A1:** inserida a regra `#avisoServidor:empty { display: none; }` (linha 405, após `#efeitosLista`) para que o `<p id="avisoServidor">` vazio (`JKP.html:32`) não seja item flex de `.grupoElementos` com `space-around` — blocos, contador e faixa ficam simétricos. Quando o aviso tem texto (file:///sem localStorage), continua visível.
2. **M1:** o bloco `.cartaoEfeito { width:140px; max-width:100%; overflow-wrap:break-word; word-wrap:break-word; }` foi removido do `@media (max-width: 480px)` das linhas 240–245 e reinserido em um `@media (max-width: 480px)` próprio (linhas 410–417) **depois** da regra base `.cartaoEfeito` (linha 343), antes do `@media (max-width: 320px)` (linha 429), que segue vencendo em ≤320 px (`width:45%`).

**`JKP.css` após a correção:** 655 linhas, 12.768 B, CRLF 655/655, UTF-8 sem BOM, SHA-256 `8410F287BF9D8B0E…`, chaves 113/113, `overflow:hidden` ausente (só o comentário), `@media` em 191 (480), 410 (480 — cartões 140 px), 429 (320) e 470 (`min-width:769px`, último bloco). Apenas `JKP.css` mudou (`JKP.html` `B813E49F…`, `JKP.js` `5841A3D5…`, `README.md` `5E5558AB…` inalterados; `PLANO.md`/relatório alterados só pelo Coordenador).

**Remediação do Coordenador (Edge headless + CDP; `f10-verificar.mjs` → `f10-verificacao.json`, `f10-extras.mjs` → `f10-extras.json`, `f10-teclado.mjs` → `f10-teclado.json`; screenshots atualizadas em `f10-shots-final/`):**

| Viewport / estado | centro dos blocos (antes → depois) | centro do contador | desvio do centro da viewport |
|---|---|---|---|
| 1280×720 (4 estados) | 721,5/716,05 → **640,00** | 640,00 | **0,00** (antes +76,05 na seleção) |
| 1366×768 (4 estados) | 759,05 → **683,00** | 683,00 | **0,00** |
| 768×1024 (4 estados) | 407,05 → **384,00** | 384,00 | **0,00** |

- 1280×720 todos os estados: `scrollW 1280/1280`, `scrollH 720/720`, `fora=0`, `clip=nenhum`; seleção: `#hp1` x 115,4–415,4, `#blocoElementosFora` x 864,6–1164,6, `#faixaSelecao`/`#painelEstado` x 20–1260, cartões 300×87 em x 178–478/490–790/802–1102; lido e FIM sem scroll/clipping; 0 erros de console.
- 1366×768: idem (`hp1` 158,4–458,4; `blocoFora` 907,6–1207,6; `scrollW 1366/1366`, `scrollH 768/768`); lido/FIM OK; 0 erros.
- 768×1024: sem overflow horizontal (`768/768`), 4 estados dentro da viewport (`maxBottom ≤ 997,1`), blocos em 40,7–300,7 e 467,3–727,3 na seleção; cartões 300 px.
- 480×800 e 375×667 (seleção): cartões agora **140×120** (480: 3 na mesma linha, top 844,8) e **140** em duas linhas em 375 (866,8 e 1002,8), iguais à largura dos blocos (220) em proporção; `scrollW = clientW` (465/465 e 375/375); sem clipping e 0 erros de console.
- 320×568: cartões 144 px (45%), `scrollW 320/320`, sem erros.
- **Teclado real (CDP `Input.dispatchKeyEvent`, 1280×720):** Tab a partir do body → HOME → AJUDA → 1º `.cartaoEfeito` (foco visível `outline: 3px solid rgb(255,255,255)`, offset 3px); **Espaço 1×** lê ("Se empatar, causa 1 de dano ao oponente."; borda `rgb(255,215,0)` = `#ffd700`; msg "celso leu \"Sorte\"..."); **Espaço 2×** seleciona P1 (indicador "celso selecionou"; borda `rgb(0,255,76)` = `#00ff4c`); Tab → 2º cartão; **Enter 1×** lê (P2: "ricardo leu \"Sacrifício\"..."; `#ffd700`); **Enter 2×** seleciona P2 ("ricardo selecionou"; `#00ff4c`) e a seleção fecha; `scrollX = scrollY = 0`; 0 erros de console.
- Testes: `node --check JKP.js` exit 0; `node --check ciclo-rodada.mjs` exit 0; `node --test` **64/64 exit 0**; `git status` 10 ` M` + 10 `??`; stage vazio; HEAD `fa1265c`.
- Achados baixos/informativos do Crítico **não** alterados por serem fora do escopo/históricos: `:hover` dourado em cartão neutro, `aria-label` em `<div>` sem `role` na faixa, botão "Jogar novamente" 107×19 px, imagem de jogada coberta com data-URI `#` (F8), fontes 11–12 px no desktop, inline de `#feedbackRodada`, contador "00:03" no FIM, folga de 76 px em 1280×720 (validar em janela real no checklist manual).

## Pareceres

- **Revisor (1ª rodada, sessão independente `ses_d437de94…`, somente leitura):** **APROVADO** — critérios 1–6 atendidos; achados não bloqueantes (baixos): frase do relatório sobre o pai de `#faixaSelecao` (retificada pelo Coordenador), regra morta `.cartaoEfeito{width:140px}` em `@media (max-width:480px)` sobrescrita pela regra base, `:hover` com borda `#ffd700` em cartão neutro, `aria-label` em `<div>` sem `role` na faixa; informativos: `.botaoIniciar:disabled` com `opacity:0.5` (isento de WCAG 1.4.3), cobertura de medição, `F10-entrega-FCC.md`/`PLANO.md` fora do escopo.
- **Crítico (1ª rodada, sessão independente `ses_d4374ac9…`, somente leitura):** **REPROVADO** —
  - **A1 (alto):** blocos de jogador e contador descentralizados (+76 px à direita em 1280×720 e 1366×768; +23–28 px em 768) porque `#avisoServidor` vazio (`JKP.html:32`) é item flex de `.grupoElementos` com `justify-content:space-around` (`JKP.css:53-61,508-518`); contradiz "centralize a ui e ux" e as afirmações de centralização no README/relatório. Correção exigida: `#avisoServidor:empty { display:none; }` (ou tirar o aviso do flex).
  - **M1 (médio):** regra `.cartaoEfeito { width:140px }` em `@media (max-width:480px)` (`JKP.css:240-245`) morta (vem antes da regra base `JKP.css:349-353`, mesma especificidade) → cartões 300 px em 480/375 contra blocos de 220 px; correção: mover para depois da base (mantendo a regra de 320 px posterior) e remedir.
  - **Baixos/informativos (não bloqueantes):** `:hover` com borda `#ffd700` em cartão neutro; `aria-label` em `<div>` sem `role` na faixa; botão "Jogar novamente" 107×19 px (herdado); imagem de jogada coberta quebrada por data-URI com `#` (herdada da F8); fontes 11–12 px no desktop (contraste OK); estilos inline de `#feedbackRodada` sobrepõem regra desktop; contador "00:03" remanescente no FIM (herdado); lacunas do script de evidência (cartões fora de `foraViewport`, Tab/Espaço não exercitados — agora coberto por `f10-teclado.mjs`, larguras 769–1279 não medidas); folga de 76 px no pior caso em 1280×720 (validar em janela real no checklist manual).
  - Critérios 1, 2, 4, 5 sem objeção bloqueante (testes/hashes/CRLF não reexecutados na sessão somente leitura do Crítico; confirmados pelo Coordenador).
- **Correção 3 (rodada 1/2 após pareceres):** A1 + M1 **corrigidos** em `JKP.css` e remedidos (acima: centralização 0,00 em 1280/1366/768; cartões 140 px em 480/375; teclado real Tab/Espaço/Enter OK; 64/64).
- **Revisor (2ª rodada, sessão independente `ses_d3e91fd3…`, somente leitura):** **APROVADO** — critérios 1–6 atendidos na versão corrigida: centralização desvio 0,00 em 1280×720/1366×768/768×1024, cartões 140 px em 480/375 e 144 px em 320, ordem correta das media queries (base → 480 corrigido → 320 → `min-width:769px`), sem scroll/corte no desktop, sem overflow horizontal em 768/480/375/320, teclado real Tab/Espaço/Enter com `:focus-visible`, contraste ≥ 4,5:1, 0 erros de console, sem `overflow:hidden`. Achados baixos: ausência de medição em larguras 769–1279 px (sugerida validação manual); histórico de escopo FCC já saneado. Confirmações de execução solicitadas e feitas pelo Coordenador: `node --test` 64/64 exit 0, `node --check` ambos exit 0, HEAD `fa1265c`, 10 ` M` + 10 `??`, stage vazio.
- **Crítico (2ª rodada, sessão independente `ses_d3e909ea…`, somente leitura):** **APROVADO** — critérios 1–6 atendidos na versão corrigida, sem regressões: A1 e M1 resolvidos, centralização desvio 0,00, cartões 140 px em 480/375 e 144 px em 320, sem scroll/corte no desktop, sem overflow horizontal, contraste ≥ 6,18:1, Tab/Espaço/Enter reais, 0 erros de console, 64/64. Achados baixos/informativos: larguras 769–1279 px não medidas, `:hover` dourado em cartão neutro, `aria-label` sem `role` na faixa, `#avisoServidor` com texto em `file://` (estado de erro fora da partida normal), screenshots móveis só do topo (cartões evidenciados numericamente) e itens herdados (botão 107×19, imagem coberta com `#`, fontes 11–12 px, inline `#feedbackRodada`, contador no FIM, smoke tests pré-existentes).

## Situação

**F10_APROVADA_TECNICAMENTE** — Fase 10, tentativa 1 · 1ª rodada: Revisor APROVADO / Crítico REPROVADO (A1/M1); correção 3 (rodada 1/2 após pareceres) aplicada somente em `JKP.css` e remedida; 2ª rodada: Revisor APROVADO + Crítico APROVADO, critérios 1–6 satisfeitos (64/64; `node --check` OK; sem scroll/corte em 1280×720 e 1366×768 em todos os estados; blocos/contador/faixa centralizados com desvio 0,00; sem overflow horizontal em 768/480/375/320; cartões `#222222`/raio 10/padding 20/largura de bloco; contraste mínimo 6,18:1; Tab/Espaço/Enter reais; 0 erros de console; CRLF/UTF-8 sem BOM; sem commit/stage/push). Artefatos finais: `JKP.html` `B813E49F…`, `JKP.js` `5841A3D5…`, `JKP.css` `8410F287…` (655 linhas, 12.768 B), `README.md` `5E5558AB…`; `ciclo-rodada.mjs`/`jogo-logica.mjs`/`testes/` intocados. **Pendente:** checklist manual do usuário (critério de aceitação humana) e autorização explícita e separada de commit/push (F9 + F10 + metadados/relatórios).
