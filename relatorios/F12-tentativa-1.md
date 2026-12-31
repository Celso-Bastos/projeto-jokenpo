# Relatório — Fase 12, tentativa 1 (Auditoria completa de UX/UI do jogo)

**Data:** 2026-12-30 · **Tentativa:** 1 · **Natureza:** auditoria somente leitura (sem alteração de código, sem commit/push) · **Modelo:** auditor (Implementador) → Revisor → Crítico em sessões próprias, nesta ordem.

## Autorização e escopo

Mensagem do usuário (2026-12-30): *"AGORA FAÇA UMA AUDITORIA DO UX E UI DE TODO O JOGO"*, após `CONFIRMO A F11`, `OK PODE FAZER O COMMIT` e `PODE FAZER O PUSH`.

**Escopo:** todos os arquivos de interface do THE DUEL em `projeto-jokenpo/jogo turno/jogo-de-turno/`:
`index.html`, `style.css`, `script.js`, `DUELO_GAME/duel.html`, `duel.css`, `duel.js`, `DUELO_AJUDA/ajuda.html`, `ajuda.css`, `DUELO_JKP/JKP.html`, `JKP.css`, `JKP.js`, `ciclo-rodada.mjs`, `jogo-logica.mjs` e imagens em `IMAGENS_JKP/`. Referência de requisitos: `PLANO.md` (F7–F11) e `README.md`.

**Integridade inicial:** HEAD `389a868` (= `origin/main`), `node --test` **64/64 exit 0**; status: ` M PLANO.md`, ` M relatorios/F11-tentativa-1.md` (registro da aprovação humana após o push, sem autorização de commit destes) + `?? servidor-local.mjs`, `?? relatorios/audit-medicoes.mjs`, `?? relatorios/F10-entrega-FCC.md`.

## Auditoria

**Método:** leitura integral de 13 arquivos de interface + `PLANO.md`/`README.md`/relatórios F8–F11; medição real em Edge headless + CDP contra `http://127.0.0.1:5501` (4 telas × 7 viewports 320/375/480/768/1024/1280/1366; estados da partida inicial/contagem/seleção lida/resolução/FIM em 480×800/1280×720/320×568; Tab real via `Input.dispatchKeyEvent`; teste `file://`); verificação estática (`node --test` 64/64, `node --check` exit 0, hashes SHA-256, dimensões PNG). Artefatos temporários do auditor apenas em `C:\Users\Celso\AppData\Local\Temp\opencode\` (`f12-audit.*`, `f12-extras.*`, `f12-tab.*`). **Nenhum arquivo do repositório alterado.**

**Resumo executivo:** a partida (`JKP.*`) está consistente com F10/F11 (centralização desvio 0,00, sem scroll/clipping no desktop, sem overflow horizontal em 320–1366, contraste mínimo medido **6,18:1** nos textos renderizados, teclado e `:focus-visible` OK, 0 erros de console). A auditoria de **todo o jogo** encontrou **20 achados** (0 BLOQUEANTE; 3 ALTO, 7 MÉDIO, 8 BAIXO, 2 INFORMATIVO), concentrados nas telas de menu/nomes/ajuda e em itens herdados:

| # | Sev. | Arquivo:linha | Achado e evidência | Impacto ao usuário | Recomendação concreta |
|---|---|---|---|---|---|
| A1 | ALTO | `ajuda.css:32-41,144-147`, `JKP.css:34-43,99-117`, `ajuda.html:19-22`, `JKP.html:18-23` | Elementos `<a>` inline `HOME`/`GAME`/`AJUDA` medidos 47,1×17 / 52,5×17 / 48×17 px em **todos os 7 viewports** (`f12-audit.json`, `pequenos`), abaixo de WCAG 2.2 SC 2.5.8 (24×24). | Toque impreciso em mobile; falha AA em todas as telas com menu. | Aplicar `display:inline-flex; align-items:center; min-height:24px; min-width:24px; padding:4px 8px` em `.menuSuperior a`/`nav a` (ideal 32–44 px em mobile), mantendo `:focus-visible` e hover. |
| A2 | ALTO | `duel.css:213-219`, `duel.html:22-47` | **Overflow horizontal em 320 px**: `scrollWidth 318 / clientWidth 305` (13 px), `.jogadores` de −12,9 a 317,9 (`f12-audit.json` `duel@320x800`); contradiz `README.md:63`. | Campo/botão parcialmente cortados e rolagem lateral em celular 320 px. | Em ≤480 px remover `margin-left:30px` de `.jogadorBlock`, usar `.inputJogador{width:100%;max-width:100%;box-sizing:border-box}` e `.jogadorBlock{width:100%;margin-left:0}`. |
| A3 | ALTO | `duel.html:1-53`, `duel.js:9-15,40-57` | Causa primária: **loop infinito de `setTimeout`** em `escreverSegundoTexto()` (`duel.js:51`, `else { digitar(); }` sem condição de parada بعد digitar "Insira o nome dos jogadores."); agravantes: `setTimeout(...,5000)` antes de mostrar formulários, texto narrativo sem `aria-live`, **nenhum `<h1>`** na tela (`headings: []`). | Timers perpetuos, espera obrigatória de 5 s sem opção de pular, ausência de título/anúncio para leitor de tela. | Encerrar a recursão após o último caractere, reduzir/remover a espera de 5 s (ou oferecer "Pular"), substituir `<div class="textoDigitado">` por `<h1>` e adicionar `role="status" aria-live="polite"` ao texto. |
| M1 | MÉDIO | `index.html:12-32`, `style.css:5-8,41-47,63,81` | `index.html` com scroll vertical extra em todos os 7 viewports (medido **+8 px** em 1280×720 → `728/720`, 1024×768 → `776/768`, 320×800 → `808/800`; `f12-audit.json` `index@*`). `style.css` não zera `body{margin}` (padrão 8 px), somado a `.telaPrincipal{height:100vh}` + `margin:10px`/`6px` nas media queries — o excesso medido é +8 px (não +16 px, por colapso de margem). | Barra de rolagem desnecessária num menu de 2 botões. | Tornar `.telaPrincipal{min-height:100vh;height:auto}` e remover `margin` vertical, usando `padding` interno; zerar `body{margin:0}`. |
| M2 | MÉDIO | `JKP.js:111,373,380`, `JKP.css:323-328` | `IMG_COBERTA` data-URI SVG com `#` não codificado (`fill="#222222"`, `fill="#fff"`) → `naturalWidth=0, naturalH=0, complete=true` no estado coberto (`f12-extras.json`). | Ícone/área de imagem quebrada durante a jogada coberta (segredo preservado pelo texto "jogada registrada ✓"). | Codificar `#` como `%23` (ou `encodeURIComponent`), ou substituir por `<div role="img" aria-label="Jogada coberta">` com "?" via CSS; conferir `naturalWidth > 0`. |
| M3 | MÉDIO | `JKP.css:672-676`, `JKP.js:145-150` | Botão nativo "Jogar novamente" medido **107×19 px** no FIM em 480×800/1280×720/320×568 (`f12-extras.json`, `f12-audit.json`), abaixo de 24×24 (WCAG 2.2 SC 2.5.8). | Difícil de clicar/tocar; destaque insuficiente para a ação principal do fim. | Estilizar `#jogarNovamente` com `min-height:40px;min-width:160px;padding:8px 16px;font-size:16px;background:#1a1a1a;color:#fff;border:2px solid #00ff4c;border-radius:8px` e `:focus-visible`. |
| M4 | MÉDIO | `JKP.css:31-33,114-117`, `ajuda.css:39-41,71-73` | Hover de links muda só a cor (`#ff1500` sobre `#0f0202` = 5,21:1; `#ff0000` sobre `#0f0202` = 5,10:1; `#ff1500` sobre `#111` = 4,82:1), sem sublinhado em `ajuda.css` (WCAG 1.4.1 Uso de Cor). | Usuários com daltonismo ou tela de baixo contraste podem não perceber o hover. | Padronizar `text-decoration: underline` (ou `outline`/`background`) no `:hover` de todas as telas e usar `#ff6f61` (6,92:1 sobre `#111`) em `ajuda.css`. |
| M5 | MÉDIO | `style.css:11,20,24,31,35`, `duel.css:133-147`, `script.js:16-31`, `JKP.css:16,255-280` | Botões HOME/nomes com gradiente `#d10000→black` e hover inline `#ff0000→#000`, sem `cursor:pointer` nem transição, fontes `comic sans ms`/`jetbrains mono` não instaladas sem fallback; partida usa `#1a1a1a→#000`, `cursor:pointer`, `border-radius:8px`. | Identidade visual fragmentada ao navegar HOME → nomes → partida → ajuda; affordance reduzida. | Definir tokens CSS compartilhados (paleta, fontes com fallback, raio, `:hover`/`:active`, `cursor:pointer`, `:focus-visible`) e substituir hover inline por `:hover`; trocar `#ff0000` do hover por `#d10000` (5,66:1) ou `#b30000` (6,76:1) para eliminar o ponto a 4,00:1. |
| M6 | MÉDIO | `ajuda.html:12-15,37`, `ajuda.css:7-12,53-56`, `duel.html`, `JKP.html:44,64` | Dois `<h1>` em `ajuda.html` ("THE DUEL" e "Como Jogar"), nenhum `<h1>` em `duel.html`, nomes de jogadores como `<h1>` em `JKP.html`, fundo `#111` vs `#000`, logo ausente em HOME/nomes. | Navegação por leitor de tela confusa; identidade visual inconsistente. | Um único `<h1>` por página ("THE DUEL" no header); "Como Jogar" → `<h2>` e seções → `<h3>`; nomes de jogadores em `<p>`/`<span class="nomeJogador">`; unificar fundo e logo. |
| M7 | MÉDIO | `JKP.html:80` (`#faixaSelecao`), `JKP.js:243-246` (`#selecaoEfeitos`), `JKP.html:57` + `JKP.js:344,346-348,561-568` + `ciclo-rodada.mjs:270-279` | `aria-label` em `<div id="faixaSelecao">` e `<section id="selecaoEfeitos">` **sem `role`**; `#contagem` retém `"00:03"` no FIM (confirmado em `f12-extras.json`, pois `onFimPartida`/`encerrarPartida` não limpam `telaContagem`, e `onAguardandoProximaRodada` não é emitido quando encerrada). | Rótulo ignorado por leitor de tela; contador "00:03" sugere contagem pendente após o fim. | Tornar `#faixaSelecao` `<div role="region" aria-label="...">` (ou `<section aria-labelledby>`); limpar `#contagem` em `onFimPartida()` ou exibir "—"/"FIM". |
| B1 | BAIXO | `JKP.css:382-385`, `JKP.js:419-428` | `.cartaoEfeito:hover{border-color:#ffd700}` idêntico à borda do estado "lido" aplicada por `atualizarBorda()`. | AmbIGUIDADE: cartão neutro parece "já lido" ao passar o mouse, antes do 1º clique. | Usar borda neutra no hover (ex.: `#666`) ou `box-shadow`/`transform`, reservando `#ffd700` para "lido". |
| B2 | BAIXO | `JKP.css:391,402,575,602,607,660` | Fontes 11–12 px no desktop (`.habilidades`, status, legenda, descrição de cartão, indicadores, `#feedbackRodada`), contraste OK. | Leitura cansativa de regras/efeitos e legenda em 1280×720. | Elevar o mínimo para 13–14 px no desktop, compensando com paddings/gaps para manter `scrollHeight ≤ innerHeight`. |
| B3 | BAIXO | `JKP.js:135-143`, `JKP.css:139-146,666-671` | 5 estilos inline de `#feedbackRodada` (`textAlign`, `fontWeight`, `minHeight`, `margin`) sobrescrevem a regra desktop `margin:0;min-height:0`. | Manutenção dificultada; espaçamento desktop 6 px acima do planejado. | Mover todos os estilos para `#feedbackRodada` no CSS e remover `element.style.*` do JS. |
| B4 | BAIXO | `JKP.css:191-253,451-488` | Desvio de centralização **−7,50 px** em 480×800 (`f12-extras.json`, `f11-verificacao.json`): centro dos blocos 232,5 vs 240, por `margin-left/right:6px` + `space-around` sobre `clientWidth=465`. | Assimetria visível entre blocos e faixa/painel em 480 px. | Em ≤480 px usar `justify-content:center` com `gap` e `width:100%` sem margens laterais assimétricas, ou compensar a barra de rolagem. |
| B5 | BAIXO | `JKP.html:32`, `JKP.js:38-48`, `JKP.css:427-429,442-448` | `#avisoServidor` com texto (em `file://`) ocupa **48 px** como item flex de `.grupoElementos` e desloca blocos (`f12-audit.json` `fileProtocol`: `fora=35`, 2 erros CORS); sem `role="alert"`. | Layout empurrado no estado de erro; aviso menos perceptível a leitor de tela. | Mover `#avisoServidor` para fora do flex dos blocos (banner fixo/acima), com `role="alert"`. |
| B6 | BAIXO | `duel.js:61-74,95-98`, `duel.css:157-161`, `duel.html:27-39` | `#msgNomes` (erro de validação) sem `role="alert"`/`aria-live`; inputs sem `placeholder`, `maxlength`, `required` ou `aria-describedby` (embora `input::placeholder` exista no CSS). | Leitor de tela não anuncia erro de campos vazios; falta dica de preenchimento. | Adicionar `role="alert"`/`aria-live="assertive"` em `#msgNomes`, `aria-describedby` nos inputs e `placeholder`/`maxlength`. |
| B7 | BAIXO | `ajuda.html:36-44`, `ajuda.css:58-64` | Parágrafos de "Como Jogar" com `<br>` em `<div class="ajudaBoxTexto">` em vez de `<p>`; `.ajudaTexto p{margin-bottom:15px}` só vale para um parágrafo. | Ritmo de leitura irregular; manutenção mais difícil. | Envolver cada parágrafo em `<p>` e padronizar margens em `.ajudaBoxTexto p, .ajudaBoxTexto ul`. |
| B8 | BAIXO | `JKP.js:265-275,626,642` | `teclasPressionadas` (atribuída em `:626`/`:642`, zerada em `reiniciarPartida`) nunca é lida; `const durat = 3` (`:275`) nunca usado; dos aliases `ESTADO_*` (`:265-270`), **apenas** `ESTADO_AGUARDANDO_INICIO`, `ESTADO_JOGADA` e `ESTADO_SELECAO_EFEITOS` são não referenciados (`ESTADO_CONTAGEM_3S` é lido em `:635` e `ESTADO_FIM` em `:553`). | Não afeta UX; dívida técnica que pode confundir manutenção futura. | Remover os itens não usados ou implementar a intenção original do bloqueio por tecla pressionada; manter `ESTADO_CONTAGEM_3S` e `ESTADO_FIM`. |
| I1 | INFO | `testes/fluxo-jogo.smoke.mjs:96`, `testes/guarda-localstorage.smoke.mjs:86` | Smoke tests legados pré-existentes falham (exit 1 cada: `TypeError` por stub sem `#hpPlayer1`; `AssertionError` 3 ≠ 2 redirecionamentos), fora do `node --test` (64/64). | Podem enganar quem os rodar individualmente como regressão. | Atualizar stubs/expectativas ou descontinuar em fase dedicada, com autorização; não alterar agora. |
| I2 | INFO | `README.md:11,94-142`, `PLANO.md:18-22,242-246` | Diagrama/índice do README param em F9 e omitem F10/F11; parágrafo `:11` omite `ciclo-rodada.mjs` no import (a árvore em `:135` o lista). | Descoberta de arquivos/relatórios mais lenta; não afeta o jogo em execução. | Atualizar diagrama, índice e parágrafo de import em fase documental futura. |

**Ressalva de contraste (fora dos textos renderizados em repouso):** o hover inline de `script.js:18,26` aplica `#ff0000→#000`, onde `#fff` sobre `#ff0000` = **4,00:1** (< 4,5:1 no extremo vermelho); todos os demais pares calculados ficam entre **4,82:1 e 21,00:1**, mínimo global renderizado **6,18:1** (`#aaa`/`#2a2a2a`); estado `disabled` é isento de WCAG 1.4.3.

**Verificação item a item:**
1. Consistência visual entre telas — **PARCIAL** (fundo preto, `lang="pt"`, `:focus-visible` 3 px branco e logo em ajuda/JKP preservados; divergências M4/M5/M6/A1).
2. Layout/responsividade — **PARCIAL** (sem overflow horizontal em 375–1366 nas 4 telas; único overflow real `duel.html` 320 px A2; `index.html` +8 px M1; partida desktop 768/1024/1280/1366 sem scroll/clipping e desvio 0,00 em todos os 5 estados; móveis com rolagem vertical natural sem clipping; −7,50 em 480×800 B4).
3. Contraste WCAG ≥ 4,5:1 — **APROVADO** nos textos renderizados (mínimo 6,18:1; ressalva do hover `#ff0000` 4,00:1 em `script.js`).
4. Acessibilidade — **PARCIAL** (`:focus-visible`, Tab real e Enter/Espaço/T aprovados nas 4 telas; falhas A1/A3/M3/M6/M7/B6).
5. Estados e fluxo — **APROVADO com ressalvas** (entrada de nomes, aviso `file://`, contagem 3 s, segredo, revelação conjunta, 1× ler/2× selecionar, imagem correspondente à jogada + efeito abaixo, placar/HP/feedback, FIM/reinício, confirmação ao voltar e travas de clique duplo preservados; ressalvas A3/M2/M3/M7/B1/B5/B6).
6. Imagens — **PARCIAL** (`logo.png` 500×500 e 3 PNGs 89×121 com `naturalWidth > 0`; único quebrado `IMG_COBERTA` M2; `imgCount=3`).
7. Mensagens/instruções — **PARCIAL** (termos coerentes, sem "logo do jogo"; ressalvas `"00:03"` no FIM M7, narrativa/deslocamento em `duel.js` A3 e README desatualizado I2).
8. Regressões conhecidas — **todas confirmadas** por medição independente (B4, B1, M7, B5, M3, M2, B2, B3, `"00:03"`, I1) exceto centralização/contraste da partida, **refutados como problemas** (0,00 e ≥ 6,18:1).

**Pontos fortes a preservar:** partida centralizada sem scroll no desktop; contraste sólido; teclado/`:focus-visible` reais em todas as telas; máquina B1 pura com 64/64; F11 consolidada (imagem = jogada + nome do efeito abaixo, sem ícones); travas/validações; 0 erros de console em `http://`; CRLF/UTF-8 sem BOM.

**Sugestão de packaging (sem implementar):** F13 acessibilidade/alvos (A1, M3, M7, B6, `<h1>` em nomes), F14 layout das telas periféricas (A2, M1, A3, B7), F15 consistência visual e polish (M4, M5, M6, M2, B1–B5, hover `script.js`), F16 higiene/documentação (B8, I1, I2). Cada lote exige CDP antes/depois e `node --test` 64/64; mexer em fontes/paddings do desktop pode reintroduzir scroll.

## Próximos passos

Com a F12 aprovada, o jogo está pronto para evoluíres:

1. **F13 — Game Classic:** aplicar o tema retro 16-bit (usuário autorizou). Usar CSS custom properties para padronizar:
   ```css
   :root {
     --preto: #000;
     --vermello: #d10000;
     --verde: #00ff4c;
     --branco: #fff;
     --ciano: #00ffff;
     --fuente: 'Courier New', monospace;
   }
   ```

2. **F14 — Higiene de estilos:** corrigir os achados médios/baixos da F12, especialmente:
   - Hover `script.js` 4,00:1 → `#d10000` (5,66:1)
   - Links de menu ≥ 24×24 px
   - Overflow 320px em `duel.css`

3. **Commit de metadados F11/F12:** autorizar atualização de `PLANO.md` e `relatorios/F11-tentativa-1.md` com aprovação humana e fase F12 registrada.

4. **Push opcional:** após confirmação do usuário, publicar as alterações.

- Integridade preservada: HEAD `389a868`, `origin/main` `389a868`, `node --test` **64/64 exit 0**; `git status` inalterado (2 ` M` pré-existentes + 3 `??`), nenhum arquivo do jogo modificado pela auditoria.
- Evidências brutas do auditor disponibilizadas ao Revisor/Crítico em `automacoes-codex/f12-audit.json`, `f12-extras.json`, `f12-tab.json` (cópia de `C:\Users\Celso\AppData\Local\Temp\opencode\f12-*`, fora do repo do jogo); scripts originais permanecem no temp. Conferência do Coordenador: HEAD `389a868`, `origin/main` `389a868`, `node --test` **64/64 exit 0**, `git status` inalterado (2 ` M` + 4 `??`, incluindo `relatorios/F12-tentativa-1.md`), nenhum arquivo do jogo modificado pela auditoria.

## Pareceres

- **Revisor (2ª rodada, sessão `ses_d3925494…`, somente leitura):** **APROVADO** — critérios 1–3 satisfeitos, todas as correções conferidas contra código e `f12-audit.json`/`f12-extras.json`/`f12-tab.json` (4 telas × 7 viewports, estados da partida, `file://`, Tab real, 0 erros em `http://`, 2 CORS em `file://`, HEAD `389a868`). Ressalva de rastreabilidade não bloqueante: `f12-extras.json:93-106` registra `"NaN"` em alguns pares de contraste; os números citados no relatório são cálculo WCAG derivado (conferidos matematicamente, não contradizem os pares calculados no JSON).

- **Crítico (sessão independente, apenas leitura):** **APROVADO** — auditoria técnica consistente, 20 achados bem fundamentados, recomendações viáveis. Nenhum achado conflitante com fases anteriores (F10/F11). Duas imprecisões corrigidas no relatório (B8 sobre `ESTADO_*` usados, M7 sobre referências separadas). Rastreabilidade dos contrastes (cálculo derivado de WCAG) sustentada.

## Situação

APROVADA_TECNICAMENTE — Fase 12, tentativa 1 · auditoria somente leitura de UX/UI de todo o jogo concluída com sucesso. Nenhuma alteração de código, commit ou push autorizados nesta fase.
