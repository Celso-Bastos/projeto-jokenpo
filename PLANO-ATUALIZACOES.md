# Plano de atualizações — THE DUEL (pós-F7)

**Data:** 2026-12-26 · **Base:** `relatorios/AUDITORIA-F8.md` (FCC) + `relatorios/REVISAO-AUDITORIA-F8.md` (OpenCode).  
**Regra de execução:** toda atualização é dividida em **2 partes** — Parte 1 = Implementador 1 (OpenCode), Parte 2 = Implementador 2 (FCC). Auditorias são feitas integralmente pelo FCC e revisadas só pelo OpenCode.  
**Status:** B1 decidido; **commit da F7 autorizado e executado antes da F8**. F8 a iniciar com autorização explícita, somente pelo Implementador 2 (FCC).

---

## ⚠️ Decisão obrigatória antes da F8: o que significa "jogada oculta"

O requisito do usuário — *"nenhum dos dois jogadores veem o que cada um colocou, somente quem clicou sabe"* — **não é implementável com privacidade real no mesmo navegador/dispositivo** (teclado global + `localStorage` compartilhado, confirmado na auditoria Parte C). Três caminhos:

| Opção | O que entrega | Custo / impacto |
|---|---|---|
| **A — Servidor local + 2 sessões (recomendada se sigilo for obrigatório)** | Duas abas/dispositivos conectados a um servidor Node (WebSocket/HTTP long-poll); cada jogador vê só a própria jogada até ambos confirmarem | Nova dependência de runtime (Node já disponível, sem `npm install` se usar `node:http`/WebSocket nativo), nova arquitetura de estado, testes de integração |
| **B1 — Simultâneo + cobrir seleção (MESMA TELA)** | Os dois jogam ao mesmo tempo (W/A/D + I/J/L); cada jogada registrada aparece como estado neutro "jogada registrada" até ambos confirmarem → revelação simultânea | **ADOTADA** (2026-12-26): sem servidor; não mostra a jogada do outro na UI; limitação declarada = quem observa o teclado/DevTools no mesmo dispositivo ainda percebe a tecla |
| **C — Jogada visível (descartada)** | Mantém W/A/D × I/J/L na mesma tela | **NÃO atende** ao requisito do usuário; só serve se ele aceitar mudar o requisito |

**Decisão do usuário (2026-12-26):** **B1** — simultâneo, mesma tela, cobrir a seleção; sem servidor. **Tecla de início da rodada:** `T` (já em `TECLAS_DO_JOGO`, `JKP.js:269`) + botão "Iniciar rodada"; a mesma tecla `T` inicia cada rodada subsequente. **Modelo de execução da F8:** **somente Implementador 2 (FCC)**; Revisor e Crítico permanecem iguais (sessões próprias, ordem obrigatória).

---

## Novo ciclo de rodada (requisito funcional unificado, válido para A ou B)

1. **Iniciar:** botão "Iniciar rodada" **+ tecla** (sugestão: `T` ou `Enter`) — a **mesma tecla** inicia cada rodada subsequente.
2. **Timer de 3 segundos** visível com contagem regressiva ao iniciar.
3. **Jogada privada:** cada jogador registra pedra/papel/tesoura sem que o outro veja (conforme opção A ou B escolhida).
4. **Seleção de bênçãos/maldições:** aparecem **3 efeitos sorteados aleatoriamente**; **1º clique = LER** o que o efeito faz (revela descrição), **2º clique = SELECIONAR** (confirma escolha). Não usar `dblclick` nativo.
5. **Transparência:** as bênçãos/maldições selecionadas na partida ficam **visíveis a todos** (slots `#habilidadesJogador1/2` + painel de efeitos ativos).
6. **Resolução:** aplica dano/efeitos via `jogo-logica.mjs`, exibe feedback, verifica fim de partida; senão, volta ao estado "aguardando iniciar" com a **mesma tecla**.

---

## Fase 8 — Fundação do novo ciclo e correções críticas de UX

**Objetivo:** máquina de estados da rodada + botão/tecla de iniciar + timer 3 s + correções A1/A2/A5 + acessibilidade base, preservando `jogo-logica.mjs` e os 47 testes.

| Parte | Responsável | Escopo |
|---|---|---|
| **Parte 1** | Implementador 1 (OpenCode) | `JKP.js` + `JKP.html`: máquina de estados (`AGUARDANDO_INICIO → CONTAGEM_3S → JOGADA → SELECAO_EFEITOS → RESOLUCAO → FIM`), botão "Iniciar rodada", tecla `T` (mesma para próxima rodada), `timerSet` reutilizado com 3 s, correção A5 (`teclasPressionadas[e.key.toLowerCase()]`), aviso de `file://` (A1), validação de nomes (A2), `lang="pt"` nos 4 HTML, `aria-label` de HP/efeitos, legenda de controles na tela (A7) |
| **Parte 2** | Implementador 2 (FCC) | `JKP.css`, `duel.css`, `style.css`, `ajuda.css`, `README.md`: estilos de botão de iniciar, contagem 3 s, painel de estado/vez, legenda, feedback responsivo em 320 px (A10), documentação do novo fluxo e da decisão A/B tomada |

**Critérios de aceitação mensuráveis:**
- `node --test` **47/47 exit 0**; `node --check` 3/3 exit 0.
- Console **zero erros**; fluxo HOME → nomes → partida → 3 s → rodada → próxima rodada pela mesma tecla, sem refresh.
- 4/4 HTML com `lang="pt"`; 0 `teclasPressionadas[e.key]` sem `toLowerCase()`; `setInterval` = `clearInterval` (sem órfãos após 10 rodadas).
- Métricas-alvo: **0** redirecionamentos silenciosos (mensagem visível em A2), **100%** dos estados com indicador visual, contraste ≥ 4,5:1 em todo texto novo.

---

## Fase 9 — Jogada oculta + seleção de 3 efeitos (1 clique lê / 2 cliques seleciona)

**Objetivo:** implementar o requisito central do usuário conforme opção A ou B escolhida.

| Parte | Responsável | Escopo |
|---|---|---|
| **Parte 1** | Implementador 1 (OpenCode) | `JKP.js` + novo módulo de sessão/estado (se A: servidor `node:http` + protocolo; se B: tela de passagem P1→P2): jogada privada; seleção de **3 efeitos sorteados aleatoriamente** com estado por cartão (`nenhum → lido → selecionado`), 1º clique revela descrição, 2º clique confirma; efeitos ativos visíveis a todos; integração com `jogo-logica.mjs` sem quebrar o contrato `sortearEfeitos` (ou extensão versionada + testes) |
| **Parte 2** | Implementador 2 (FCC) | `JKP.html`/`JKP.css` + `README.md` + `ajuda.html`: cartões de efeitos (estados visualmente distintos: não lido / lido / selecionado), tela de passagem ou de sessão, texto da ajuda atualizado para o novo ciclo, instruções de execução da opção A ou B |

**Critérios de aceitação mensuráveis:**
- **Testes novos** (ampliação de escopo autorizada na F8/F9): cobertura da máquina de estados, do timer 3 s, do 1º/2º clique e da privacidade da jogada (≥ 90% das transições testadas); `node --test` 100% pass.
- Protocolo verificado: **0 vazamento** da jogada de P1 na tela/estado de P2 antes da revelação (no modelo A, por sessão; no modelo B, por etapa de transição).
- 3 efeitos sorteados por rodada, 1º clique = descrição visível sem selecionar, 2º clique = seleção confirmada; efeitos da partida visíveis a todos após resolução.
- Mesma tecla inicia a próxima rodada; **zero erros de console**; checklist manual aprovado.

---

## Fase 10 — Polimento, acessibilidade e robustez (pós-auditoria)

**Objetivo:** zerar os achados restantes da auditoria e ampliar testes de orquestração DOM.

| Parte | Responsável | Escopo |
|---|---|---|
| **Parte 1** | Implementador 1 (OpenCode) | Correções A3 (estado vazio dos slots), A4 (indicador de vez), A6 (bloqueio de scroll durante partida), A8 (trava de clique duplo), A9 (confirmação ao voltar), A14 (placar persistente); suíte de testes de orquestração (smoke → `node:test` com DOM stub) |
| **Parte 2** | Implementador 2 (FCC) | Correções A10 (feedback em 320 px), A11/A12 (contraste e ARIA), A13 (`<h1>logo do jogo</h1>` → "THE DUEL"), README/ajuda finais, relatório de entrega |

**Critérios de aceitação mensuráveis:**
- Checklist manual: fluxo completo, 320/375/768/1280 px, Tab com foco visível, leitor de tela (rótulos de HP/efeitos), zero erros de console.
- Métricas-alvo: **0** HTML sem `lang`, **0** `<img>` sem `alt`, **0** pares texto/fundo < 4,5:1, **0** funções > 80 linhas em `JKP.js`, **100%** dos estados de rodada com feedback textual visível.

---

## Rastreabilidade dos achados da auditoria

| Achado | Fase de destino |
|---|---|
| A1 (servidor sem aviso), A2 (redirect silencioso / nomes vazios), A5 (Shift), A7 (legenda), A12 parcial (`lang`) | **F8** |
| Requisitos do novo ciclo (botão/tecla, 3 s, jogada oculta, 3 efeitos 1º/2º clique, efeitos visíveis, mesma tecla) | **F8 + F9** (depende da opção A/B) |
| A3, A4, A6, A8, A9, A10, A11, A12 (ARIA), A13, A14 | **F10** |
| Cobertura de testes (47 unitários só cobrem `jogo-logica.mjs`) | **F9 + F10** |

## Autorizações pendentes

- **Decisão A / B / C** sobre privacidade da jogada (bloqueante para F9; F8 pode iniciar após escolha).
- **Autorização explícita de início** de cada fase (`Iniciar F8`, etc.).
- **Commit/push** de F7 + metadados F6.5 (pendente desde a aprovação técnica de F7) — autorização separada.
- Arquivos auxiliares criados para a auditoria/servidor: `servidor-local.mjs`, `f8-auditoria-prompt.txt` (raiz do workspace), `relatorios/audit-medicoes.mjs`, `relatorios/AUDITORIA-F8.md`, `relatorios/REVISAO-AUDITORIA-F8.md` — decisão de manter/remover antes do próximo commit.
