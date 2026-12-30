# Relatório — Fase 11, tentativa 1 (Exibição do efeito selecionado junto com a imagem da jogada)

**Data:** 2026-12-29 · **Tentativa:** 1 · **Modelo:** Parte 1 = Implementador 1 (OpenCode); Parte 2 = Coordenador, por autorização explícita da opção `2` após bloqueio do FCC (`fcc-claude.exe`) por Device Guard/Controle de Aplicativo; Revisor + Crítico em sessões próprias, nesta ordem.

## Autorização e escopo

Mensagens do usuário (2026-12-29):
1. *"ta legal no geral o jogo so falta aparecer no final apareceer a imagem de o que a pessoa selecionou"*
2. *"1. deve aparecer no mesmo lugar onde aparece tesoura pedra e papel, segundo nao deve aparecer os efeitos con icones somente as opçoes pedra papel e tesoura"*
3. *"pode iniciar a f11"*

**Escopo (PLANO.md → Fase 11):**

| Parte | Responsável | Arquivos |
|---|---|---|
| Parte 1 | Implementador 1 (OpenCode) | `JKP.html`, `JKP.js` |
| Parte 2 | Implementador 2 (FCC) | `JKP.css`, `README.md` |

**Critérios:** exibir o efeito selecionado em texto no mesmo espaço de `#imagemDinamica1`/`#imagemDinamica2` ao resolver a rodada; sem ícones de efeito; imagens de pedra/papel/tesoura preservadas como únicas opções visuais de jogada; segredo da jogada coberta preservado antes da revelação; sem scroll/corte em 1280×720 e 1366×768; sem overflow horizontal em 768/480/375/320; centralização desvio 0,00; contraste ≥ 4,5:1; `:focus-visible`, Tab/Enter/Espaço; `node --test` 64/64; `node --check` OK; `ciclo-rodada.mjs`, `jogo-logica.mjs` e `testes/` intocados; CRLF/UTF-8 sem BOM; sem commit/stage/push.

## Integridade inicial

- HEAD `fa1265c` (= `origin/main`), stage vazio, `git status` 10 ` M` + 10 `??` (F9 + F10 em árvore de trabalho; sem commit).
- `node --test`: **64/64 exit 0**; `node --check` `JKP.js`/`ciclo-rodada.mjs` exit 0.
- Hashes (16 primeiros): `JKP.html` `B813E49FDD40B4C2…`, `JKP.js` `5841A3D56641FB3F…`, `JKP.css` `8410F287BF9D8B0E…`, `ciclo-rodada.mjs` `665979BF4B5591FC…`, `jogo-logica.mjs` `E97AAB5FE6E55368…`.
- `DUELO_JKP/IMAGENS_JKP/`: `papelreal.png`, `pedrareal.png`, `tesourareal.png` (nenhuma imagem de efeito).

## Parte 1 — Implementador 1 (OpenCode) — concluída e verificada (versão inicial; substituída pela correção pós-aprovação abaixo)

**Arquivos:** `JKP.html` (`F0F8226D61B2C933…`, 113 linhas, CRLF 113/113, sem BOM) e `JKP.js` (`7B65A0286BEFFA4F…` na entrega; `783C53EB08DD1516…` após a correção 1/2, 678 linhas, CRLF 678/678, sem BOM).

**Mudanças:** `#efeitoSelecionado1`/`#efeitoSelecionado2` (`<p class="item efeitoSelecionado" aria-label="Efeito selecionado pelo Jogador 1|2" aria-live="polite" hidden>`) inseridos em cada `.elementos1` logo após `#imagemDinamica1`/`#imagemDinamica2`, sem `<img>`/ícone/emoji; `exibirEfeitoNoLugarDaImagem(efeitos)` chamada por `exibirEfeitosSorteados()` na resolução (texto, `hidden=false`, `.visivel` e `.ocultaNaRevelacao` na imagem); `limparEfeitoNoLugarDaImagem()` no hook `onIniciarContagem` e em `reiniciarPartida()`; `encerrarPartida()` preserva o FIM. Na correção 1/2, `nomeEfeitoSelecionado(campo)` passou a exibir apenas `efeito.nome` no lugar da imagem (sem repetir a string `${efeito.nome} (${tipo})` do slot `#habilidadesJogador1/2`). Lógica B1, ARIA, teclado, `#faixaSelecao`, 64 testes e `ciclo-rodada.mjs`/`jogo-logica.mjs` preservados.

## Parte 2 — Implementador 2 (FCC) → sob Coordenador por autorização do usuário (opção `2`) — versão inicial, SUPERADA pela correção pós-aprovação

**Bloqueio do FCC:** `fcc-claude.exe` barrado por política de Controle de Aplicativo / Device Guard (`NotSigned`, exit 4551) e servidor `127.0.0.1:8082` recusando conexão. Usuário autorizou explicitamente a opção `2`: *Coordenador executa a Parte 2 (`JKP.css` + `README.md`), mantendo Revisor e Crítico independentes depois*. Prompt preservado: `automacoes-codex/f11-parte2-prompt.txt`.

**Arquivos alterados:** `JKP.css` (`8410F287…` → `E8A9F715E9AC7260…`, 690 linhas, 13.572 B, CRLF 690/690, UTF-8 sem BOM, chaves 117/117, nenhum `overflow:hidden`), `README.md` (`5E5558AB…` → `A5A118B038FB73D0…`, uma frase "Exibição do efeito selecionado (Fase 11)") e, na **correção posterior ao Revisor (rodada 1/2)**, `JKP.js` (`7B65A028…` → `783C53EB08DD1516…`, 678 linhas, CRLF 678/678, UTF-8 sem BOM).

**Regras aplicadas NA VERSÃO INICIAL (`JKP.css:330-361`, SUPERADAS — ver "Correção pós-aprovação" abaixo):**
```css
.elementos1 { position: relative; }
.imagemDinamica.ocultaNaRevelacao { visibility: hidden; }
.efeitoSelecionado { display: none; }
.efeitoSelecionado.visivel {
  display: flex; position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%); width: 100%; max-width: 300px;
  min-height: 72px; margin: 0; padding: 8px 12px; box-sizing: border-box;
  align-items: center; justify-content: center; text-align: center;
  color: #fff; font-size: 14px; font-weight: bold; line-height: 1.3;
  overflow-wrap: break-word; word-wrap: break-word; pointer-events: none;
}
```
Escolha da versão inicial (SUPERADA): `visibility:hidden` na imagem mantinha a caixa/altura do bloco e evitava salto; o texto absoluto centralizado sobre a área da imagem ocupava o mesmo espaço visual, `#fff` sobre `#222222` = **15,91:1** (≥ 4,5:1), sem ícone nem nova imagem (`imgCount=3`: logo + 2 jogadas). O feedback visual do usuário mostrou que a imagem de pedra/papel/tesoura não podia desaparecer; a correção pós-aprovação abaixo mantém a imagem visível e coloca o texto em fluxo logo abaixo.

**Correção 1/2 após parecer do Revisor (M1 + B1 + B2, Coordenador):**
- **M1:** `JKP.js` ganhou `nomeEfeitoSelecionado(campo)` (apenas `efeito.nome`, sem `(bencao)`/`(maldicao)`), usada por `exibirEfeitoAbaixoDaImagem` (antigo `exibirEfeitoNoLugarDaImagem`) em `#efeitoSelecionado1/2`; `#habilidadesJogador1/2` segue com `descreverEfeitoSelecionado()` (`${efeito.nome} (${tipo})`), preservando A3/A12 sem duplicar a string idêntica no mesmo cartão.
- **B1:** `f11-verificar.mjs` estendido para medir **6 estados** (inicial, contagem, seleção com 1º clique "lido", resolução, próxima rodada e FIM com `#jogarNovamente` visível) × **6 viewports** → `f11-verificacao.json` e screenshots `f11-shots/f11-*-resolucao.png` / `f11-*-fim.png`.
- **B2:** cabeçalho do relatório alinhado à autorização da opção 2.

## Verificações do Coordenador

**Estáticos (versão final):** `node --check JKP.js` exit 0; `node --check ciclo-rodada.mjs` exit 0; `node --test` **64/64 exit 0**; `JKP.html` `C9166E3A…` (113/113 CRLF), `JKP.js` `4AED2EB9…` (670/670 CRLF, `exibirEfeitoAbaixoDaImagem`/`limparEfeitoAbaixoDaImagem`, sem `.ocultaNaRevelacao`), `JKP.css` `6A0D2533…` (677/677 CRLF), `README.md` `0BDDAA28…`; `ciclo-rodada.mjs` `665979BF…` e `jogo-logica.mjs` `E97AAB5F…` inalterados; HEAD `fa1265c`, 21 entradas no `git status` (10 ` M` + 11 `??`, incluindo `F11-tentativa-1.md`), stage vazio; sem commit/push.

**Navegador real (Edge headless + CDP, `f11-verificar.mjs` → `f11-verificacao.json`; screenshots `f11-shots/`):** estados inicial, contagem (T), seleção (W+I, 1º clique lido), resolução, próxima rodada (T) e FIM (`#jogarNovamente` visível) em 1280×720, 1366×768, 768×1024, 480×800, 375×667 e 320×568 (36 combinações).

| Viewport | estados desktop (1280×720 / 1366×768) | demais viewports | desvio / clipping / console |
|---|---|---|---|
| 1280×720 | 6/6 estados: `scrollW 1280/1280`, `scrollH 720/720` | — | 0,00 / nenhum / 0 erros |
| 1366×768 | 6/6 estados: `scrollW 1366/1366`, `scrollH 768/768` | — | 0,00 / nenhum / 0 erros |
| 768×1024 | — | 6/6: `768/768`, `1024/1024` | 0,00 / nenhum / 0 erros |
| 480×800 | — | 6/6: `465/465`, rolagem vertical natural | −7,50 (pré-existente) / nenhum / 0 erros |
| 375×667 | — | 6/6: `375/375`, rolagem vertical natural | 0,00 / nenhum / 0 erros |
| 320×568 | — | 6/6: `320/320`, rolagem vertical natural | 0,00 / nenhum / 0 erros |

- Na **resolução** e no **FIM**: `#efeitoSelecionado1/2` visíveis com **apenas o nome do efeito** (ex.: `"Escudo amaldiçoado"`, `"Sorte"`), `#imagemDinamica1/2` `visibility:hidden`, `imgCount=3` (nenhuma imagem/ícone novo).
- Nos estados **inicial**, **contagem**, **seleção** e **próxima rodada**: parágrafos `hidden`/sem `.visivel`, imagens `visibility:visible` (inicial ou `.jogadaCoberta`), segredo preservado.
- Screenshot `f11-shots/f11-1280x720-resolucao.png` confirma visualmente: "Escudo amaldiçoado" e "Sorte" no lugar das imagens, sem ícones, sem duplicar a string com `#habilidadesJogador1/2` ("Escudo amaldiçoado (maldicao)" / "Sorte (bencao)"), blocos centralizados e sem scroll.
- Contraste do novo texto `#fff`/`#222222` = 15,91:1; demais pares inalterados da F10 (mínimo 6,18:1).

## Correção pós-aprovação (feedback visual do usuário, 2026-12-29)

Usuário informou com screenshot: *"apareceu somente a bençao / maldiçao faltou a pedra ou papel ou tesoura"*. A interpretação anterior (ocultar a imagem e sobrepor o texto no mesmo espaço) estava incorreta. Correção aplicada na própria F11:
- `JKP.js` (`7B65A028…` → `39038BC2…` → `9381849F9C4C6BA2…`, 670 linhas, CRLF 670/670): `exibirEfeitoNoLugarDaImagem()` deixou de adicionar `.ocultaNaRevelacao` à imagem; a classe e suas duas referências defensivas foram removidas de `JKP.js`; `#efeitoSelecionado1/2` continua exibindo apenas `efeito.nome` via `nomeEfeitoSelecionado()`, persistindo no FIM e limpando em `onIniciarContagem`/`reiniciarPartida`.
- `JKP.css` (`E8A9F715…` → `6A0D25335F05DD1C…`, 677 linhas, CRLF 677/677, sem `overflow:hidden`): removidos `.elementos1{position:relative}` e `.imagemDinamica.ocultaNaRevelacao{visibility:hidden}`; `.efeitoSelecionado.visivel` agora é `display:block` em fluxo, `max-width:300px`, `margin:2px auto 0`, `padding:0 8px`, `#fff` 14 px bold, centralizado — aparece **logo abaixo da imagem**, sem sobreposição.
- `README.md` (`A5A118B0…` → `0BDDAA28B80490B2…`) e comentários em `JKP.html` (`F0F8226D…` → `C9166E3AC599987D…`, 113 linhas, CRLF 113/113): redação alinhada a "imagem permanece visível + nome do efeito logo abaixo, sem ícones"; título do relatório e `PLANO.md` atualizados.

**Verificação após a correção:** `node --check JKP.js` exit 0; `node --test` **64/64 exit 0**; `f11-verificar.mjs` → `f11-verificacao.json` (36 combinações: 6 estados × 6 viewports): desktop 1280×720 e 1366×768 sem scroll/clipping, desvio 0,00; 768/480/375/320 sem overflow horizontal; **imagens `visibility:visible` na resolução e no FIM**, `#efeitoSelecionado1/2` visíveis com o nome do efeito logo abaixo da imagem (1280×720: imagem y 261–333, efeito y 339–357,2, status y 357,2–375,6, habilidades y 375,6–393,3 — sem sobreposição); `imgCount=3`; 0 erros de console; CRLF/UTF-8 sem BOM; HEAD `fa1265c`, 21 entradas no `git status`, stage vazio, sem commit/push. Screenshot `f11-shots/f11-1280x720-resolucao.png` confirma visualmente papel/tesoura + "Maldição do azar" / "Escudo abençoado".

## Correção pós-aprovação 2 (feedback: "A IMAGEM QUE APARECE NAO VARIA NEM CORRESPONDE AO QUE O JOGADOR SELECIONOU", 2026-12-30)

**Causa raiz:** `resolverRodada()` definia corretamente `imagemDinamica1/2.src = JOGADA_PARA_IMG[jogadaP1/P2]` (`JKP.js:489-490`), mas logo depois chamava `resetarImagens()` (`JKP.js:547`, pré-existente desde o baseline) que sobrescrevia `src` com `IMAGEM_INICIAL1` (`papelreal.png`) e `IMAGEM_INICIAL2` (`tesourareal.png`), além de apagar `#statusJogada1/2`. Assim a imagem nunca variava: sempre papel para P1 e tesoura para P2, ignorando a jogada real.

**Correção em `JKP.js` (`4AED2EB9…` → `96DFB33D20A25BAD…`, 673 linhas, CRLF 673/673, sem BOM):** removido `resetarImagens()` e o apagamento de `#statusJogada1/2` do fim de `resolverRodada()`; `resetarImagens()` e o restore de `#statusJogada1/2` passaram a ocorrer em `onIniciarContagem` (próxima rodada) e em `reiniciarPartida()`. Imagens e status da jogada revelada permanecem até a próxima contagem/reinício; os efeitos em texto, a limpeza e o FIM seguem como na correção anterior.

**Verificação dedicada (`f11-imagens.mjs` → `f11-imagens-jogada.json`, screenshots `f11-shots/f11-img-*.png`):** 3 rodadas com jogadas distintas em 1280×720:
- R1 `A` (Papel) × `L` (Pedra): `papelreal.png` + status `Papel` / `pedrareal.png` + status `Pedra` (efeitos "Maldição do azar" / "Sacrifício").
- R2 `D` (Pedra) × `I` (Tesoura): `pedrareal.png` + status `Pedra` / `tesourareal.png` + status `Tesoura` (efeitos "Força" / "Escudo abençoado").
- R3 `W` (Tesoura) × `J` (Papel): `tesourareal.png` + status `Tesoura` / `papelreal.png` + status `Papel` (efeitos "Sorte" / "Maldição do azar").
- `naturalWidth=89` em todas (imagens carregadas), `imgCount=3`, `scrollH 720/720`, 0 erros de console; `f11-verificar.mjs` reexecutado (36 combinações sem scroll/clipping/erros), `node --check` exit 0, `node --test` **64/64 exit 0**, `git status` 21 entradas, HEAD `fa1265c`, stage vazio, sem commit/push.

## Pareceres

- **Revisor e Crítico da versão anterior:** APROVADO (antes do feedback visual; **não** se aplicam à correção pós-aprovação).
- **Revisor (correção pós-aprovação, 1ª rodada, sessão `ses_d3e27e00…`, somente leitura):** **REPROVADO** por divergências textuais (critérios funcionais 1–5 conformes): (1) médio — `JKP.js` ainda removia defensivamente `.ocultaNaRevelacao` enquanto relatório/PLANO afirmavam que a referência fora retirada; (2) baixo — comentários em `JKP.html`/`JKP.js` e título do relatório com terminologia antiga "no lugar da imagem"; (3) baixo — pedido de reexecução independente das verificações estáticas/git. **Correção aplicada:** removidas as duas linhas mortas de `JKP.js`, alinhados os comentários/título e reexecutados `node --test` (64/64), `node --check` (exit 0), `f11-verificar.mjs` (36 combinações, sem erros), CRLF/BOM e git (HEAD `fa1265c`, stage vazio).
- **Revisor (correção pós-aprovação, 2ª rodada, sessão `ses_d3e2444c…`, somente leitura):** **REPROVADO** por divergências documentais (critérios funcionais 1–5 conformes): M1 — `PLANO.md` misturava a "Situação" da F11 com a da F10 e citava regras/hashes da versão superada; M2 — seções históricas do relatório e título da F11 sem rótulo de "versão anterior superada"; B1 — nomes internos `exibirEfeitoNoLugarDaImagem`/`limparEfeitoNoLugarDaImagem`; B2 — reexecução independente das verificações estáticas/git. **Correção aplicada:** `PLANO.md` separado em "Situação F11" e "Situação F10" (sem regras superadas), seções históricas do relatório rotuladas como SUPERADAS, funções renomeadas para `exibirEfeitoAbaixoDaImagem`/`limparEfeitoAbaixoDaImagem`, e reexecutados `node --test` (64/64), `node --check` (exit 0), `f11-verificar.mjs` (36 combinações, 0 erros), CRLF/BOM e git (HEAD `fa1265c`, stage vazio, 21 entradas).
- **Revisor e Crítico da correção pós-aprovação 1:** APROVADO (**não** se aplicam à correção pós-aprovação 2).
- **Revisor (correção pós-aprovação 2, sessão `ses_d3946fb5…`, somente leitura):** **APROVADO** — critérios 1–5 conformes; causa raiz resolvida, imagem × jogada × status × feedback conferidos em 3 rodadas distintas, segredo/FIM/limpeza/F10 preservados, 36 combinações sem scroll/clipping/erros, sem regressão. Achados baixos não bloqueantes: terminologia antiga em `automacoes-codex/f11-verificar.mjs:1-2` (script auxiliar, fora dos 4 arquivos finais) e reexecução independente dos estáticos/git pelo Coordenador — feita: `node --test` 64/64 exit 0, `node --check` ambos exit 0, hashes `JKP.html` `C9166E3A…`, `JKP.js` `96DFB33D…`, `JKP.css` `6A0D2533…`, `README.md` `0BDDAA28…`, `ciclo-rodada.mjs` `665979BF…`, `jogo-logica.mjs` `E97AAB5F…`, CRLF 113/113, 673/673, 677/677 sem BOM, HEAD `fa1265c`, 10 ` M` + 11 `??`, stage vazio.
- **Crítico (correção pós-aprovação 2, sessão `ses_d3944f2f…`, somente leitura):** **APROVADO** — critérios 1–5 conformes, nenhum bloqueante nem falha corrigível: causa raiz eliminada, imagens variam e correspondem à jogada real e ao feedback em 3 rodadas, efeito em texto logo abaixo sem ícones, segredo/FIM/limpeza/F10 preservados, 36 combinações sem scroll/clipping/erros. Achados baixos não bloqueantes: comentário antigo em `f11-verificar.mjs:1-2` (fora dos 4 arquivos finais), variação de `src` medida só em 1280×720 (código independente de viewport), `#jogarNovamente` verificado por leitura de código, e não reexecução de estáticos na sessão somente leitura (confirmados pelo Coordenador).

## Situação

**F11_APROVADA_TECNICAMENTE** — Fase 11, tentativa 1 · versão final após correção pós-aprovação 2: **a imagem de pedra/papel/tesoura varia e corresponde à jogada real de cada jogador, permanece visível, e o nome do efeito selecionado aparece em texto logo abaixo**, sem ícones e sem duplicar `#habilidadesJogador1/2`; Parte 1 (OpenCode) + Parte 2/correções (Coordenador por autorização opção 2); Revisor e Crítico independentes **APROVADO / APROVADO**, critérios 1–5 satisfeitos (`node --test` 64/64; `node --check` OK; 3 rodadas com jogadas distintas + 36 combinações estado×viewport sem scroll/clipping/erros; desktop desvio 0,00; sem overflow horizontal; `imgCount=3`; segredo, FIM, limpeza, próxima rodada e F10 preservados; contraste 15,91:1; CRLF/UTF-8 sem BOM; sem commit/stage/push). Artefatos finais: `JKP.html` `C9166E3A…`, `JKP.js` `96DFB33D…` (673 linhas), `JKP.css` `6A0D2533…` (677 linhas), `README.md` `0BDDAA28…`; `ciclo-rodada.mjs`/`jogo-logica.mjs`/`testes/` intocados. **Pendente:** checklist manual do usuário e autorização explícita e separada de commit/push (F9 + F10 + F11 + metadados/relatórios).
