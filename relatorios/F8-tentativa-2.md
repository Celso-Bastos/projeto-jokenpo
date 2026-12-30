# F8 — tentativa 2 (retomada após BLOQUEADA)

## Autorização

- **2026-12-26 · mensagem do usuário:** *"sim"* — resposta à proposta: *"Autoriza a retomada da F8 (tentativa 2) com essas correções pontuais via OpenCode, seguida de Revisor → Crítico novamente?"*.
- **Motivo:** tentativa 1 BLOQUEADA pelo Crítico (`CRITICA: BLOQUEADO`) com falha crítica confirmada (timer órfão em `irParaSelecaoEfeitos`, rodadas 2/2 esgotadas).
- **Executor:** OpenCode (correções pontuais), Revisor e Crítico em sessões próprias, nessa ordem.

## Escopo exato

1. **Timer órfão (CRÍTICO):** cancelar `idContagem` em `irParaSelecaoEfeitos()` + guarda `if (estadoAtual !== ESTADO_CONTAGEM_3S) return;` no `onFim` do `timerSet`.
2. **Indicadores por jogador (MÉDIO):**cartões de efeito com marcação distinta de P1 e P2 para não sobrescrever a atribuição quando ambos escolhem o mesmo cartão.
3. **Documentação (MÉDIO):** alinhar `ajuda.html:63-64` ao `README.md:72` (vez alternada P1→P2 na seleção de efeitos).
4. **Limpeza (BAIXO):** remover import `DANO_BASE` não usado em `JKP.js:12`.

## Integridade inicial

- HEAD **`da4f8fe`**, `origin/main` = `2b0e212`; `git diff --cached --name-only` = vazio.
- `node --test` **47/47 exit 0**; `node --check` 3/3 exit 0; CRLF íntegro nos arquivos editados na tentativa 1.
- Preservados: `jogo-logica.mjs`, `testes/`, `PLANO-ATUALIZACOES.md`, `relatorios/AUDITORIA-F8.md`, `relatorios/REVISAO-AUDITORIA-F8.md`, `relatorios/audit-medicoes.mjs`, `servidor-local.mjs`, `relatorios/F8-tentativa-1.md`.

## Execução

1. **Timer órfão (CRÍTICO da tentativa 1):**
   - `iniciarRodada()` — `onFim` do `timerSet` agora começa com `if (estadoAtual !== ESTADO_CONTAGEM_3S) return;` (impede callback remanescente de alterar estado ou re-sortear efeitos).
   - `irParaSelecaoEfeitos()` — cancela `idContagem` (`clearInterval(idContagem); idContagem = null;`) antes de `estadoAtual = ESTADO_SELECAO_EFEITOS` quando `verificarJogadas()` antecipa a transição (ambos jogam em <3 s).
   - Resultado: **zero intervalos órfãos**, seleção e resolução intactas, `AGUARDANDO_INICIO` preservado para a próxima rodada pela tecla `T`/botão.
2. **Indicadores por jogador (MÉDIO):** `montarCartaoEfeito()` cria `indicador-p1-${efeito.id}` e `indicador-p2-${efeito.id}` independentes + `atualizarBorda()` que considera leitura/seleção de ambos; se P1 e P2 escolherem o mesmo cartão, **ambas as atribuições permanecem visíveis** e a borda reflete os dois sem sobrescrita.
3. **Documentação (MÉDIO):** `ajuda.html:63` agora declara a **vez alternada (primeiro P1, depois P2)** na seleção de efeitos, alinhada a `README.md:72` e `JKP.js`.
4. **Limpeza (BAIXO):** removido `DANO_BASE` do import em `JKP.js:5-13` (código morto).

### Verificação do Coordenador (literal)

- CRLF íntegro: `JKP.js` **663/663**, `ajuda.html` **74/74** · **LF solto = 0**, sem BOM, UTF-8 · `JKP.js` **159/159** chaves.
- Presenças confirmadas: guarda `estadoAtual !== ESTADO_CONTAGEM_3S` no `onFim` ✓ · `clearInterval(idContagem)` em `irParaSelecaoEfeitos()` ✓ · `indicador-${chave}-${efeito.id}` ✓ · sem `DANO_BASE` ✓.
- `node --test` → **47/47, exit 0**; `node --check` nos 3 JS → **exit 0** (3×).
- HEAD `da4f8fe`, stage vazio, `jogo-logica.mjs`/`testes/` intactos; nenhum arquivo novo além de `relatorios/F8-tentativa-2.md`.

## Pareceres

- **Revisor (tentativa 2): `REVISAO: APROVADO`** — confirmou os 2 cenários críticos do timer corrigidos (sem re-sorteio, sem `T` bloqueado), indicadores independentes por jogador, `atualizarBorda()`, documentação coerente e 0 achados bloqueantes; 2 baixos (higiene de estado herdada, sem impacto funcional) + verificações de shell delegadas ao Coordenador (executadas e anexadas).
- **Crítico (tentativa 2): `CRITICA: APROVADO`** — reanalisou independentemente os **7 caminhos do timer** (jogar <3 s, um <3 s + outro >3 s, ambos >3 s, `T` durante contagem, `T` durante seleção/resolução, fim de partida, "Jogar novamente"): **zero órfãos, re-sorteio, estado preso, `ReferenceError` ou `TypeError`**; confirmou inicialização de `efeitoLidoPorJogador`/`efeitoSelecionadoPorJogador` e indicadores por jogador; 2 baixos sem impacto funcional (`reiniciarPartida` não zera estados de seleção, mas `renderizarSelecaoEfeitos` os zera; `botaoIniciar.disabled` reabilitado em `reiniciarPartida`). Limitação de B1 (teclado compartilhado) declarada e aceita. *"Nada detectado que impeça a entrega técnica da F8."*

## Commit e push (2026-12-27)

- Autorização do usuário: *"faça os dois push"*.
- Commit F8 **`fa1265c`** `feat: novo ciclo de rodada com jogada coberta e selecao de efeitos (F8)` · 11 arquivos · 1018+/373− (9 do jogo + `PLANO.md` + `F8-tentativa-1/2.md`).
- Push `2b0e212..fa1265c  main -> main` — publicou **F7 (`da4f8fe`) + F8 (`fa1265c`)**; `origin/main` = `fa1265c`.
- Não rastreados preservados (fora do commit): `PLANO-ATUALIZACOES.md`, `relatorios/AUDITORIA-F8.md`, `relatorios/REVISAO-AUDITORIA-F8.md`, `relatorios/audit-medicoes.mjs`, `servidor-local.mjs`.

## Situação

**APROVADA e ENTREGUE** (tentativa 2 · Revisor APROVADO + Crítico APROVADO · commit `fa1265c` + push `2b0e212..fa1265c`); checklist manual do usuário permanece disponível; `node --test` 47/47.
