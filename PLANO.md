# Plano de conclusão — THE DUEL (projeto-jokenpo)

Planejamento em fases para corrigir, completar e entregar o jogo, usando o repositório
localizado em `projeto-jokenpo/` (clonado de https://github.com/Celso-Bastos/projeto-jokenpo.git).

**Estado atual:** `main` limpa, 11 commits, projeto de aprendizado (Replit, 2024).

## Status das fases

| Fase | Situação | Tentativa | Relatório |
| --- | --- | --- | --- |
| 1 — Estabilização crítica | ✅ APROVADA (Revisor + Crítico; 0 correções) | 1 | [F1-tentativa-1](relatorios/F1-tentativa-1.md) |
| 2 — HTML/CSS válido | ✅ APROVADA (Revisor + Crítico; 0 correções) | 1 | [F2-tentativa-1](relatorios/F2-tentativa-1.md) |
| 3 — Núcleo da partida | ✅ APROVADA (Revisor + Crítico; 0 correções) | 1 | [F3-tentativa-1](relatorios/F3-tentativa-1.md) |
| 4 — Bênçãos e maldições | ✅ APROVADA (Revisor + Crítico; 0 correções) | 1 | [F4-tentativa-1](relatorios/F4-tentativa-1.md) |
| 5 — Fluxo, timer e robustez | ✅ APROVADA (Revisor + Crítico; 1 correção pontual no relatório, 0 em código) | 1 | [F5-tentativa-1](relatorios/F5-tentativa-1.md) |
| 6 — Higiene do repositório | ✅ APROVADA e ENTREGUE (Revisor + Crítico; 1 rodada de correções, só no `README.md`, 0 em código; commit `2b0e212` + push `7bc56cd..2b0e212` com autorização) | 1 | [F6-tentativa-1](relatorios/F6-tentativa-1.md) |
| 11 - Exibição do efeito selecionado junto com a imagem da jogada | ✅ APROVADA (tentativa 1 · `CONFIRMO A F11` em 2026-12-30 · commit `389a868` + push `fa1265c..389a868`) | 1 | [F11-tentativa-1](relatorios/F11-tentativa-1.md) |
| 10 — Centralização da UI/UX (faixa de efeitos, sem scroll) | ✅ F10_APROVADA_TECNICAMENTE (tentativa 1 · 2 implementadores: Parte 1 OpenCode / Parte 2 FCC · 1 rodada de correção após pareceres · Revisor e Crítico APROVADO na 2ª rodada; aguarda checklist manual e autorização de commit/push) | 1 | [F10-tentativa-1](relatorios/F10-tentativa-1.md) |
| 9 — Testes do ciclo B1 + polimento pós-auditoria | ✅ F9_APROVADA_TECNICAMENTE (tentativa 1 · 2 implementadores: Parte 1 OpenCode / Parte 2 FCC · Revisor APROVADO + Crítico APROVADO · 2 rodadas de correção; aguarda checklist manual + autorização de commit/push) | 1 | [F9-tentativa-1](relatorios/F9-tentativa-1.md) |
| 8 — Novo ciclo B1 | ✅ APROVADA e ENTREGUE (tentativa 2 · Revisor APROVADO + Crítico APROVADO · 0 correções na tentativa 2 · commit `fa1265c` + push `2b0e212..fa1265c` com autorização; checklist manual pendente) | 2 | [F8-tentativa-2](relatorios/F8-tentativa-2.md) |
| 7 — Polimento e entrega | ✅ APROVADA e COMMITADA (tentativa 2 · 2 implementadores · Revisor APROVADO + Crítico APROVADO · 0 correções na tentativa 2 · commit `da4f8fe`; push pendente de autorização) | 2 | [F7-tentativa-2](relatorios/F7-tentativa-2.md) |
| 12 — Auditoria completa UX/UI | ✅ APROVADA_TECNICAMENTE (2026-12-30 · Revisor APROVADO + Crítico APROVADO; 20 achados, 0 BLOQUEANTE) | 1 | [F12-tentativa-1](relatorios/F12-tentativa-1.md) |
| 13 — Game Classic: Estilo retro 16-bit | ✅ APROVADA (2026-12-31 · OpenCode corrigiu paleta e scripts; Revisor+Crítico APROVADO) | 1 | [F13](fases/F13.md) |
| 14 — Higiene de estilos | ✅ APROVADA_TECNICAMENTE (2027-01-01 · tentativa 4 + 1 correção · Revisor APROVADO + Crítico APROVADO nos 10 critérios; `node --test` 247/247; aguarda checklist manual e autorização de commit/push) | 4 | [F14-tentativa-1](relatorios/F14-tentativa-1.md) |

**Autorização da F5:** 2026-12-23 · mensagem do usuário: *"sim, continue ativo e vamos prosseguir com o projeto de finalizaçao do jogo ok?"* — F4 aprovada por Revisor e Crítico; F5 iniciada na ordem obrigatória (Implementador → Revisor → Crítico). Integridade inicial registrada: `JKP.js` SHA-256 `3A33B82E…C48CF0`, `jogo-logica.mjs` `5723C031…E2FFF84`, `git status` = baseline conhecida (4 ` M` + untracked conhecidos), nenhum commit.

**Autorização de escopo — dois implementadores:** 2026-12-24 · mensagem do usuário: *"divida as proximas atualizaçoes em 2 partes sempre, uma para o implementador 1 e uma para o implementador 2 o fcc. verifique agoras e ele esta funcionando corretamente"* — FCC (`fcc-claude`, Claude Code 2.1.357) verificado funcionando em 2026-12-24 (API `/v1` OK, 86 modelos, teste ponta-a-ponta `FUNCIONANDO`, escrita real em pasta de teste); regra válida a partir da próxima atualização (F6).

**Início da F6:** 2026-12-24 · mensagem do usuário: *"ok pode fazer a fasee 6 de acordo com o que disse do planejamento de 2 implementadores"* — tentativa 1. Escopo dividido: Parte 1 = Implementador 1 (OpenCode): remoções 6.1–6.3 + backlog `(→F6)` (`ajuda.js` 0 B sem referências; regra `.hidden` não usada em `duel.html:9`) + `.gitignore`; Parte 2 = Implementador 2 (FCC): `README.md`. Commit (6.5, mensagem convencional) e push (6.6) ficam para autorização separada. Integridade inicial: HEAD `7bc56cd`; `git status` = baseline conhecida (4 ` M` + `PLANO.md`, `jogo-logica.mjs`, `relatorios/`, `testes/` untracked); hashes dos alvos: zip `6DA83D84…B2175` (1.287.861 B), log `DB0E6B5C…0AB071` (325 B), `teste.html` `E3B0C442…B855` (0 B), `ajuda.js` `E3B0C442…B855` (0 B); nenhum commit, nenhum stage.

**Aprovação da F6:** 2026-12-24 · Revisor **APROVADO** (condição (a)–(f) executada e confirmada) e Crítico **APROVADO** (auditoria independente do `README.md` linha a linha × código — nenhuma afirmação falsa). 1 rodada de correções (limite 2), toda de conteúdo no `README.md`, 0 em código: `relatorios/` no diagrama, comando Python "na raiz do repositório", nomes reais dos relatórios (`F1-tentativa-1.md`…`F6-tentativa-1.md`). Verificações: `node --test` **47/47** (3×, exit 0), stage vazio, HEAD `7bc56cd` sem commits, hashes `duel.html` `E8E65628…D02B`, `.gitignore` `5CB05BDA…FFB3`, `README.md` final `22AB6D74…F57A` (5.860 B). Achados não-bloqueantes registrados para F7: `.vscode/` rastreado fora do diagrama do README, divergência setas × `I/J/L` (`ajuda.html:38` × `JKP.js:340-350`), `preventDefault` sensível a Shift (`JKP.js:312`). **Pendência de autorização:** 6.6 push. Teste manual da §7 do relatório (Live Server + conferir o README) disponível ao usuário.

**Commit da F6 (6.5):** 2026-12-24 · mensagem do usuário: *"autoriza"* (à proposta `chore: higieniza repositorio, adiciona README e testes (F1-F6)`). Identidade aplicada **inline** (`-c user.name/-c user.email`, sem alterar configuração), reaproveitando a do último commit do histórico: `Celso-Bastos <159384789+Celso-Bastos@users.noreply.github.com>` — a 1ª tentativa falhou por identidade ausente (`fatal: unable to auto-detect email address`) e nada foi perdido (stage mantido). Resultado: **`2b0e212`** · 22 arquivos · 3.407 inserções / 86 remoções · `git status` = `working tree clean` · nenhum push na ocasião.

**Push da F6 (6.6):** 2026-12-24 · mensagem do usuário: *"autoriza push"* — `git push origin main` → `7bc56cd..2b0e212  main -> main`; `origin/main` confirmado em `2b0e212`; branch `main` atualizada com o remoto. F6 **entregue**. Restam como modificações pendentes só os metadados de registro desta operação (`PLANO.md`, `relatorios/F6-tentativa-1.md`), para a próxima autorização de commit.

**Início da F7:** 2026-12-24 · mensagem do usuário: *"iniciar f7"* — tentativa 1, modelo de 2 implementadores. Escopo dividido: **Parte 1** = Implementador 1 (OpenCode), markup + JS: 7.1 `<title>`/typos (`JKP.html:7` e `index.html:7` = "replit", `duel.html` sem title, `ajuda.html` = "ajuda"), 7.2 marcação (4 `<img>` (1 com `alt=""`), `for="jogador1/2"` × `id="jogador01/02"` em `duel.html:27-36`, `<li>` dentro de `<a>` em `ajuda.html:19-20` e `JKP.html:19-20`), backlog JS (`preventDefault` sensível a Shift em `JKP.js:312`, nomes genéricos no feedback `JKP.js:233,242`) e divergência textual setas × `I/J/L` na ajuda. **Parte 2** = Implementador 2 (FCC), CSS + documentação: 7.3 responsividade básica (**nenhum `@media` hoje**), 7.2 CSS (foco de teclado — **nenhum `:focus`/`outline` hoje**, contraste do HP, layout do feedback) e `README.md` (diagrama `.vscode/`, refletir mudanças). 7.4 (testes + checklist manual) e 7.5 (relatório de entrega) ficam com o Coordenador/validação final. Integridade inicial: HEAD **`2b0e212`** (baseline commitada — todo diff é verificável); `git status` = só ` M PLANO.md` e ` M relatorios/F6-tentativa-1.md` (metadados preexistentes); nenhum stage, nenhum commit novo.

**Aprovação técnica da F7 (tentativa 2):** 2026-12-25 · **Revisor `REVISAO: APROVADO`** e **Crítico `CRITICA: APROVADO`** (sessões próprias, nesta ordem, sem acesso do Crítico ao parecer do Revisor; 0 rodadas de correção na tentativa 2). Os 2 achados que bloquearam a tentativa 1 foram independentemente confirmados como resolvidos: `#hpPlayer1, #hpPlayer2` `#000` sobre `#00ff4c` → **15,408:1 ≈ 15,41:1 (AAA)** em todos os breakpoints; `.container` base antes dos `@media` em `ajuda.css`. Verificações: `node --test` **47/47 exit 0**, `node --check` 3× exit 0, `git diff --stat` 13 arquivos 358+/43−, stage vazio, HEAD `2b0e212`. **7.5** consolidada em `relatorios/F7-tentativa-2.md`. **Pendem:** checklist manual do usuário (7.4 — critério de aceitação: Live Server, fluxo completo, ambos os HPs legíveis, telas pequenas, zero erros de console) e autorização separada para commit + push da F7 (e metadados F6.5 pendentes).

**Retomada da F7 (tentativa 2):** 2026-12-25 · mensagem do usuário: *"autorizo"* (resposta à proposta de retomada para corrigir o `#hpPlayer2` e a cascata de `ajuda.css`). Impedimento removido pela autorização explícita de intervenção; nova tentativa com rodadas de correção reiniciadas (limite 2), mantida a regra de 2 implementadores. Escopo dividido: **Parte 1** = Implementador 1 (OpenCode), `JKP.css` — estender o fundo verde `#00ff4c` e geometria de `#hpPlayer1` a `#hpPlayer2` (ou restringir `color:#000` só a `#hpPlayer1`), eliminando preto-sobre-preto; **Parte 2** = Implementador 2 (FCC), `ajuda.css` — mover `.container` base antes dos `@media` para que as margens responsivas não sejam anuladas. Integridade inicial da tentativa 2: HEAD **`2b0e212`**, `git diff --cached` vazio, `git status` = 13 ` M` + `?? relatorios/F7-tentativa-1.md` (sem arquivos novos ainda), `node --test` **47/47 exit 0**. Tentativa 1 permanece documentada em `relatorios/F7-tentativa-1.md` (BLOQUEADA pelo Crítico).

**Bloqueio da F7 (tentativa 1):** 2026-12-25 · Revisor (3ª sessão; 2 anteriores falharam por transporte da API) emitiu **APROVADO** com 0 achados bloqueantes; **Crítico** (sessão própria, sem acesso ao parecer do Revisor) emitiu **`CRITICA: BLOQUEADO`** com falha crítica confirmada pelo Coordenador: `#hpPlayer1, #hpPlayer2 { color: #000 }` em `JKP.css:128-131`, mas só `#hpPlayer1` tem `background-color: #00ff4c` (`JKP.css:86-95`); `#hpPlayer2` (`JKP.html:60`) fica preto sobre `body { background-color: black }` (`JKP.css:11`) → contraste 1:1, invisível (a afirmação "~17:1" para ambos em `F7-tentativa-1.md:42` é falsa). Achado MÉDIO: `.container` base em `ajuda.css:135-142` vem depois dos `@media` e anula `margin-left/right` responsivos (`ajuda.css:96-133`). Rodadas de correção esgotadas (2/2) → **F7_BLOQUEADA**, preservadas as evidências, sem commit/stage/push; aguarda decisão do usuário (ex.: autorizar retomada com correção pontual do `#hpPlayer2` e da cascata de `ajuda.css`). Demais critérios: `node --test` 47/47, stage vazio, HEAD `2b0e212`; checklist manual e "zero erros de console" seguem pendentes do usuário.

**Aprovação da F5:** 2026-12-23 · Revisor **APROVADO** e Crítico **APROVADO** (0 correções em código; 1 correção pontual de metadado no relatório, linha 51). Verificações: `node --check` 6/6, `node --test` 47/47, smoke fluxo 8+1+5, smoke guarda 4/4, baseline git intacta (HEAD `7bc56cd`, nenhum commit), 11/11 SHA-256 conferidos. Achados não bloqueantes do Crítico (registrados para F7): `e.repeat` antes do `preventDefault` (`JKP.js:308-314`, sem efeito prático), `Enter` no form de nomes (`duel.html:45`), setas × `I/J/L` (`ajuda.html:38`), typo "Validção" no relatório. Teste manual da §7 do relatório permanece disponível ao usuário (servidor local).

**Backlog levantado nas fases (para F5/F6/F7):** `for="jogador1/2"` ≠ ids `jogador01/02` (duel.html:24,32 → F7.2 acessibilidade); `<li>` dentro de `<a>` sem `<ul>` (JKP.html/ajuda.html → F7); `<title>replit` (→ F7.1); `ajuda.js` 0 B e `.hidden` não usado (→ F6); ~~`textContent` nos HPs~~ (concluído na Fase 3); **F6/README:** o jogo exige servidor local (Live Server) por causa do `type="module"` — o "duplo clique" só vale para as telas sem módulo; **F5.2:** auto-repeat sem `e.repeat` ganhou custo com dano real; **F7:** layout do `#feedbackRodada` em flex row (JKP.css:66-70), nomes genéricos "Jogador 1/2" no feedback vs nomes reais, contraste do número de HP; **F5/F6 (código):** derivar `efeitoAge` de `deltasDoEfeito` em `jogo-logica.mjs:240-255` (hoje consistente, mas 2 pontos de verdade); conflito textual `ajuda.html:38` (seleção por teclas) × `:42` (sorteio aleatório) — resolver no texto na F7.
**Stack:** HTML/CSS/JS puro — sem build, sem dependências. Testes com `node:test` (nativo, sem instalação).

## Regras de governança deste plano

- Cada fase é executada na ordem: **Implementador → Revisor → Crítico** (sessões próprias).
- Uma fase só começa após a anterior estar aprovada.
- **Commit, push, remoção de arquivos versionados e instalações exigem autorização
  explícita e específica do usuário**, pedida separadamente da aprovação da fase.
- Nenhum critério é reduzido para passar; nenhuma evidência é simulada.
- **Divisão em dois implementadores (autorizada em 2026-12-24):** toda atualização
  futura divide-se em **2 partes** — Parte 1 ao **Implementador 1** (OpenCode, sessão
  própria) e Parte 2 ao **Implementador 2** (FCC, execução própria via `fcc-claude`).
  Revisor e Crítico avaliam **o conjunto** das duas partes, na ordem obrigatória.
  Mecanismo verificado em 2026-12-24: `fcc-claude -p` executou tarefa de escrita de
  ponta a ponta (arquivo criado, 7,7 s, 2 turnos) com tráfego confirmado no log do
  `fcc-server` (`/v1/messages` → NVIDIA NIM, 200). A API admin de sessões de código
  (`/admin/api/code/sessions`) exige o CLI Codex (`npm install -g @openai/codex`),
  **não instalado** — qualquer instalação exige autorização específica e fica fora
  do mecanismo acima.

---

## Fase 1 — Estabilização crítica (o jogo carrega e responde)

**Objetivo:** eliminar os erros que impedem a partida de funcionar.

| # | Tarefa | Arquivo / linha |
| --- | --- | --- |
| 1.1 | Corrigir `document.addEventListenerH` → `document.addEventListener` | `DUELO_JKP/JKP.js:129` |
| 1.2 | Corrigir `jogadap2` → `jogadaP2` e **mover** a comparação para dentro de `verificarJogadas()` (hoje roda 1× no load com `null`) | `JKP.js:70-74` |
| 1.3 | Corrigir `'Pedraa'` → `'Pedra'` | `JKP.js:121` |
| 1.4 | Após comparar, zerar `jogadaP1`/`jogadaP2` (código comentado em 65-66) para começar nova rodada | `JKP.js` |
| 1.5 | Remover o bloco `alert` como único resultado (mantido até a Fase 3 substituir por dano real) | `JKP.js:62` |

**Critérios de aceitação:**
- Console sem erros (`TypeError`, `ReferenceError`) ao abrir `JKP.html`.
- W/A/D e I/J/L registram jogadas; com ambas as jogadas feitas, a comparação executa e zera.
- Nenhum arquivo fora do escopo alterado.

**Riscos:** `timerSet` na tecla `t` continua criando `setInterval` duplicado — corrigido na Fase 5, registrado como dívida conhecida.

---

## Fase 2 — HTML/CSS válido

**Objetivo:** markup correto para o CSS e o JS funcionarem como pretendido.

| # | Tarefa | Arquivo |
| --- | --- | --- |
| 2.1 | Remover as 2 `</div>` órfãs | `DUELO_GAME/duel.html:53-54` |
| 2.2 | Unificar atributos `class` duplicados (`class="item" class="nomeJogador"` etc.) — hoje a 2ª classe é descartada | `DUELO_JKP/JKP.html` |
| 2.3 | Renomear `id="habilidadesJogador2"` duplicado → `habilidadesJogador1` no bloco do P1 | `JKP.html:46` |
| 2.4 | Trocar `</img>` por `/>` e remover `</p>` órfão; `<div>` dentro de `<h3>` → estrutura válida | `JKP.html`, `ajuda.html:43` |
| 2.5 | Criar as classes `.escondido` / `.aparecendo` no CSS (hoje só existe `.hidden` no `<style>` inline) e alinhar com as classes usadas no JS | `DUELO_GAME/duel.css`, `duel.html` |
| 2.6 | Remover `ajuda.js` vazio do `<html>` (ou excluí-lo — ver Fase 6) | `ajuda.html:63` |

**Critérios de aceitação:**
- HTML passa no validador W3C sem erros (verificação manual documentada).
- Efeito de aparição dos formulários visível após 5 s.
- IDs usados por `getElementById` existem e são únicos.

---

## Fase 3 — Núcleo da partida (lógica de jogo real)

**Objetivo:** transformar o `alert` em jogo de verdade, com testes automatizados.

| # | Tarefa |
| --- | --- |
| 3.1 | Criar módulo puro `DUELO_JKP/jogo-logica.mjs` com funções **testáveis sem DOM**: `determinarVencedor(j1, j2)` (pedra>tesoura, tesoura>papel, papel>pedra, empate), `calcularDano(resolucao, buffs)` → dano base −2 na vitória, 0 no empate |
| 3.2 | Aplicar dano a `vidaP1`/`vidaP2` e **atualizar os elementos de HP na tela** (hoje os `<h4>` nunca mudam) |
| 3.3 | Fim de rodada: animação/feedback do resultado (sem `alert`), reset das jogadas e das imagens |
| 3.4 | Fim de partida: quando PV ≤ 0, exibir vencedor e botão "Jogar novamente" / voltar ao menu |
| 3.5 | Testes com `node:test` (nativo): tabela de vitórias, empates, dano base, casos-limite (PV 0, jogadas null) |

**Critérios de aceitação:**
- `node --test` passa 100% (relatório no relatório da fase).
- Vitória causa −2 PV no oponente; empate 0; tela reflete o valor.
- Partida termina e permite reiniciar.
- Lógica de jogo isolada do DOM (só o módulo `jogo-logica` é importado pelos testes).

---

## Fase 4 — Bênçãos e maldições (o grande bloco de conteúdo)

**Objetivo:** implementar as regras descritas em `ajuda.html`.

| # | Tarefa |
| --- | --- |
| 4.1 | Modelo de efeitos: **Bênçãos** — Força (+1 dano na vitória), Escudo abençoado (−1 dano sofrido na derrota), Sorte (1 dano no empate). **Maldições** — Sacrifício (+3 dano causado e −1 sofrido na vitória), Escudo amaldiçoado (+1 dano sofrido na derrota e 2 de dano ao oponente), Maldição do azar (4 de dano no empate; caso contrário −2 de dano para si) |
| 4.2 | Sorteio automático: no máximo 1 bênção e 1 maldição por jogador por rodada |
| 4.3 | Integração com `calcularDano()` (a lógica de buffs entra na função pura, antes do DOM) |
| 4.4 | UI: exibir os efeitos ativos nos slots `buffsDebuffs` / `habilidades` (hoje vazios) |
| 4.5 | Testes: cada efeito isolado, combinações bênção+maldição, limites de 1+1 |

**Critérios de aceitação:**
- Todos os 6 efeitos funcionam conforme o texto da ajuda (item a item conferido).
- Testes cobrem os 6 efeitos + limites; `node --test` 100%.
- Nenhum efeito se acumula além do permitido.

---

## Fase 5 — Fluxo, temporizador e robustez

**Objetivo:** experiências sem travamentos entre telas.

| # | Tarefa |
| --- | --- |
| 5.1 | `timerSet`: usar `let`/`const` corretos (vírgula inválida em `JKP.js:80`), guardar o `setInterval` e limpar com `clearInterval` ao fim da contagem; não reiniciar a cada keydown |
| 5.2 | `keyup` funcional (após 1.1) + `e.preventDefault()` em teclas do jogo para não rolar a página; ignorar auto-repeat |
| 5.3 | Guardas: abrir `JKP.html` sem `localStorage` → redireciona ao menu em vez de exibir "null" |
| 5.4 | Botões "voltar"/HOME consistentes em todas as telas; fluxo menu → nomes → partida → resultado → menu |
| 5.5 | Testes manuais do fluxo completo (script passo a passo no relatório da fase) |

**Critérios de aceitação:**
- Nenhum `setInterval` órfão após 10 rodadas (verificável por inspeção do código/teste).
- Fluxo completo jogável do início ao fim sem refresh manual.

---

## Fase 6 — Higiene do repositório ⚠️ exige autorização

**Objetivo:** repositório limpo e profissional. **Remoção de arquivos versionados e
qualquer commit exigem autorização explícita e específica do usuário.**

| # | Tarefa | Autorização |
| --- | --- | --- |
| 6.1 | Remover `jogo turno/jogo-de-turno.zip` (1,2 MB duplicado) | commit → autorizar |
| 6.2 | Remover `replit_zip_error_log.txt` | commit → autorizar |
| 6.3 | Remover `teste.html` vazio | commit → autorizar |
| 6.4 | Criar `.gitignore` e `README.md` (como rodar, controles, regras) | commit → autorizar |
| 6.5 | Padronizar mensagens de commit (conventional commits) | — |
| 6.6 | **Push** para `origin` | autorização de push separada |

**Critérios de aceitação:** árvore sem artefatos de ferramenta; README permite rodar com
Live Server (obrigatório para `JKP.html` desde a Fase 3 — `type="module"` é bloqueado por
CORS em `file://`; duplo clique só para as telas sem módulo) e documenta controles e regras;
diff revisado antes de qualquer commit.

---

## Fase 7 — Polimento e entrega final

**Objetivo:** acabamento.

| # | Tarefa |
| --- | --- |
| 7.1 | Títulos/`<title>` (hoje "replit"), typos de comentários e textos |
| 7.2 | Acessibilidade: `alt` das imagens, `label` dos inputs, contraste, foco de teclado |
| 7.3 | Responsividade básica (o jogo é de teclado, mas telas pequenas não podem quebrar) |
| 7.4 | Revisão final: rodar todos os testes, fluxo completo, checklist manual |
| 7.5 | Relatório de entrega: o que foi feito, o que ficou pendente |

**Critérios de aceitação:** checklist manual aprovado; testes 100%; zero erros de console.

---

**Commit da F7 (2026-12-26):** mensagem do usuário: *"vou querer b1 inicie primeiro o commit da f7 depois faça a f8 usando somente o implementador 2 FCC e o revisor e o critico permanecem iguais"* — autorização específica para commit (sem push). Identidade inline `Celso-Bastos <159384789+Celso-Bastos@users.noreply.github.com>`; resultado **`da4f8fe`** `feat: polimento de acessibilidade, responsividade e entrega (F7)` · 15 arquivos · 532+/43− (F7 + metadados F6.5 pendentes); excluídos do commit os 5 artefatos de auditoria/plano/servidor (não rastreados). HEAD `da4f8fe`, stage limpo, `origin/main` = `2b0e212` (push ainda não autorizado).

## Fase 8 — Novo ciclo de rodada (modelo B1) · somente FCC

**Aprovação técnica da F9 (2026-12-27):** **Revisor `REVISAO: APROVADO`** e **Crítico `CRITICA: APROVADO`** (sessões próprias, nesta ordem; 2 rodadas de correção: rodada 1 = avisos do FCC sobre contraste de `#7dff9c` e cartões focáveis; rodada 2 = regressão A11 no `.botaoIniciar`, A13 em `ajuda.html`, README 64 testes, `registrarJogada` duplicada). **17 testes novos** (`ciclo-b1.test.mjs`) sobre máquina pura `ciclo-rodada.mjs`, **64/64 exit 0**, `node --check` 5/5, todos os achados A3–A14 atendidos, nenhum par de contraste < 4,5:1, CRLF/UTF-8 íntegro, HEAD `fa1265c`, stage vazio. **Pendem:** checklist manual do usuário e autorização separada de commit/push.

**Início da F9 (2026-12-27):** mensagem do usuário: *"inicie a f9"* — autoriza a Fase 9 (testes automatizados do ciclo B1 + achados restantes da auditoria F8). A F8 absorveu integralmente o ciclo B1 previsto para F8+F9; a F9 executa a parte de **testes de orquestração** e os achados **A3/A4/A6/A8/A9/A10/A11/A12(ARIA)/A13/A14**. Modelo: **2 implementadores** (Parte 1 = OpenCode: `JKP.js`, `JKP.html`, `testes/*.mjs` novos; Parte 2 = FCC: `JKP.css`, `style.css`, `README.md`, `ajuda.html`), retomando a regra geral desde a F6 (a exceção "somente FCC" valeu só para a F8); Revisor e Crítico em sessões próprias, nessa ordem. Integridade inicial: HEAD **`fa1265c`**, `origin/main` = `fa1265c`, stage vazio, `node --test` 47/47, `node --check` 3/3, 5 artefatos não rastreados preservados. Artefato: `relatorios/F9-tentativa-1.md`.

**Commit e push F7 + F8 (2026-12-27):** mensagem do usuário: *"faça os dois push"* — autorização para commitar a F8 e publicar F7 + F8. Identidade inline `Celso-Bastos <159384789+Celso-Bastos@users.noreply.github.com>`. Commit F8 **`fa1265c`** `feat: novo ciclo de rodada com jogada coberta e selecao de efeitos (F8)` · 11 arquivos · 1018+/373−; push `git push origin main` → **`2b0e212..fa1265c  main -> main`** (inclui `da4f8fe` F7 + `fa1265c` F8); `origin/main` = `fa1265c`. Fora do commit, não rastreados: `PLANO-ATUALIZACOES.md`, `relatorios/AUDITORIA-F8.md`, `relatorios/REVISAO-AUDITORIA-F8.md`, `relatorios/audit-medicoes.mjs`, `servidor-local.mjs`. Checklist manual da F8 segue disponível ao usuário.

**Aprovação técnica da F8 (tentativa 2, 2026-12-26):** **Revisor `REVISAO: APROVADO`** e **Crítico `CRITICA: APROVADO`** (sessões próprias, nesta ordem, 0 correções na tentativa 2). A falha crítica da tentativa 1 foi erradicada nas duas camadas (`clearInterval` em `irParaSelecaoEfeitos` + guarda `estadoAtual !== CONTAGEM_3S` no `onFim`); o Crítico reanalisou os 7 caminhos do timer sem órfãos, re-sorteio ou estado preso, e confirmou indicadores independentes por jogador e documentação coerente. Verificações: `node --test` **47/47 exit 0**, `node --check` 3/3, CRLF 663/663 (`JKP.js`), HEAD `da4f8fe`, stage vazio. **Pendem:** checklist manual do usuário (critério de aceitação: novo ciclo, jogar em <3 s e após 3 s, `T`/botão, 3 cartões 1º lê/2º seleciona, efeitos visíveis, zero erros de console) e autorização separada de commit + push.

**Retomada da F8 (tentativa 2, 2026-12-26):** mensagem do usuário: *"sim"* — autoriza retomada com as correções pontuais do bloqueio (timer órfão, indicadores por jogador, alinhamento de `ajuda.html`, remoção de `DANO_BASE`), via OpenCode, seguida de Revisor → Crítico em sessões próprias. Rodadas de correção reiniciadas (limite 2); integridade inicial: HEAD `da4f8fe`, stage vazio, `node --test` 47/47, `node --check` 3/3, CRLF íntegro. Artefato: `relatorios/F8-tentativa-2.md`. Tentativa 1 permanece documentada em `relatorios/F8-tentativa-1.md` (BLOQUEADA pelo Crítico).

**Bloqueio da F8 (2026-12-26):** Revisor **APROVADO** na reavaliação pós-rodada 2 (8/9 achados resolvidos; 1 baixo não bloqueante); **Crítico `CRITICA: BLOQUEADO`** com falha crítica **não detectada antes** e confirmada pelo Coordenador: `irParaSelecaoEfeitos()` (`JKP.js:454`) não cancela `idContagem` quando `verificarJogadas()` antecipa a transição (ambos jogam em <3 s, fluxo normal), e `onFim` (`JKP.js:285-294`) não guarda `estadoAtual === ESTADO_CONTAGEM_3S` → (a) se a seleção ainda estiver aberta, `onFim` chama `irParaSelecaoEfeitos()` **novamente**, re-sorteando os 3 efeitos e apagando leituras/seleções; (b) se a resolução já terminou, `onFim` redefine `estadoAtual = ESTADO_JOGADA` depois de `AGUARDANDO_INICIO`, bloqueando a tecla `T` e o botão para a próxima rodada. Achados médios: indicador único por cartão (P2 sobrescreve a atribuição de P1) e `ajuda.html` omite a vez alternada. **Rodadas 2/2 esgotadas → F8_BLOQUEADA**, evidências preservadas, sem commit/stage/push; aguarda autorização de retomada (correção mínima: `clearInterval(idContagem)` em `irParaSelecaoEfeitos` + guarda no `onFim`, indicadores por jogador e alinhamento da ajuda), seguida de nova Revisão + Crítica.

**Exceção de correção da F8 (2026-12-26):** mensagem do usuário: *"2"* (resposta à opção 2: *"Autorizar o OpenCode a aplicar essas 3 correções pontuais (exceção ao 'somente FCC'), seguindo depois para Revisor → Crítico"*). A FCC entregou a F8 mas a rodada 1 falhou por API 402 (Ollama Cloud, sem créditos); o usuário autorizou o OpenCode a aplicar V1 (CRLF em 5 arquivos), V2 (manter efeitos visíveis em `resolverRodada`) e V3 (status neutro de aguardo). Revisor e Crítico permanecem em sessões próprias, nessa ordem.

**Início da F8 (2026-12-26):** mensagem do usuário: *"vou querer b1 inicie primeiro o commit da f7 depois faça a f8 usando somente o implementador 2 FCC e o revisor e o critico permanecem iguais"* — após o commit `da4f8fe`, autoriza **Iniciar F8** com **somente o Implementador 2 (FCC)** (exceção explícita à regra de 2 implementadores para esta fase), mantendo Revisor e Crítico em sessões próprias, nessa ordem. Modelo **B1**: simultâneo na mesma tela, seleção coberta (estado neutro) até a revelação, sem servidor; tecla `T` + botão "Iniciar rodada" (mesma tecla para a próxima rodada), timer 3 s, 3 efeitos sorteados (1º clique lê / 2º clique seleciona), efeitos ativos visíveis a todos; correções A1/A2/A5/A7 e `lang="pt"`. Integridade inicial: HEAD **`da4f8fe`**, stage vazio, `node --test` 47/47, 5 artefatos não rastreados de auditoria/plano/servidor preservados. Artefatos: `relatorios/F8-tentativa-1.md`, `PLANO-ATUALIZACOES.md`.

## Fase 10 — Centralização da UI/UX (faixa de efeitos, sem scroll)

**Pedido do usuário (2026-12-28):** *"a seleçao de maldiçoes e bençaos devem ser selecionados pelos mesmos botoes da [imagem] centralize a ui e ux"* e, respondendo à pergunta de posicionamento: *"a tela nao deve ter scrool e numa faixa central abaixo dos dois blocos"*.

**Objetivo:** a seleção de bênçãos/maldições (`#selecaoEfeitos`, 3 cartões `.cartaoEfeito`) passa a usar o **mesmo padrão visual dos blocos de jogador** (`.blocoElementos`: `background-color:#222222`, `border-radius:10px`, `padding:20px`, centralizado) e fica numa **faixa central abaixo dos dois blocos**; a tela de partida é centralizada e **não tem scroll** no desktop. A lógica B1 (`ciclo-rodada.mjs`), `jogo-logica.mjs` e os 64 testes são preservados; contraste ≥ 4,5:1, foco visível e teclado (Tab/Enter/Espaço) mantidos.

| Parte | Responsável | Escopo |
|---|---|---|
| **Parte 1** | Implementador 1 (OpenCode) | `JKP.html` + `JKP.js`: nova faixa dedicada `#faixaSelecao` logo **abaixo de `.grupoElementos`** (os dois blocos), recebendo `#selecaoEfeitos` (em vez de `#botaoVoltar`); remover os estilos inline de `.cartaoEfeito` que impedem o CSS de aplicar o padrão `.blocoElementos`; preservar lógica B1, ARIA, teclado e indicadores |
| **Parte 2** | Implementador 2 (FCC) | `JKP.css` (e `style.css` se necessário) + `README.md`: `.cartaoEfeito` no mesmo visual de `.blocoElementos`; `#faixaSelecao`/`#efeitosLista` centralizados em linha; layout da partida centralizado e **sem scroll** (desktop); manter contraste ≥ 4,5:1, `:focus-visible`, responsivo 320–1280 sem overflow horizontal; README coerente |

**Critérios de aceitação mensuráveis:**
- `node --test` **64/64 exit 0**; `node --check` em `JKP.js` e `ciclo-rodada.mjs` exit 0; `ciclo-rodada.mjs`, `jogo-logica.mjs` e `testes/` intocados (47 + 17 testes originais).
- `#selecaoEfeitos` montado em `#faixaSelecao`; no DOM real, `#faixaSelecao` é filha de `.tela` logo após `.elementosTela` (que envolve `.grupoElementos`) e antes de `#painelEstado` — abaixo dos dois blocos; `#botaoVoltar` sem `#selecaoEfeitos`.
- `.cartaoEfeito` com os mesmos tokens visuais de `.blocoElementos` (`background-color:#222222`, `border-radius:10px`, `padding:20px`, largura de bloco) e `#efeitosLista` em linha centralizada com os 3 cartões; estados lido (borda `#ffd700`) e selecionado (borda `#00ff4c`) preservados.
- **Sem scroll** em **1280×720** e **1366×768**: `documentElement.scrollHeight <= innerHeight` e `scrollWidth <= innerWidth` em todos os estados da partida, inclusive durante a seleção de efeitos; sem overflow horizontal em 768/480/320 px.
- Contraste ≥ 4,5:1 em todo texto (incluindo `#aaa`/`#7dff9c` dos cartões e estados lido/selecionado), `:focus-visible` nos cartões, Tab/Enter/Espaço funcionando; zero erros de console; CRLF/UTF-8 sem BOM; sem commit/stage/push.

**Situação (2026-12-30): F11_APROVADA_TECNICAMENTE.** Usuário informou: *"A IMAGEM QUE APARECE NAO VARIA NEM CORRESPONDE AO QUE O JOGADOR SELECIONOU"*. Causa raiz: `resolverRodada()` definia a imagem pela jogada, mas chamava `resetarImagens()` no fim, restaurando papel/tesoura fixos e apagando `#statusJogada1/2`. Correção em `JKP.js` `96DFB33D…` (673 linhas, CRLF 673/673): `resetarImagens()` e o restore de `#statusJogada1/2` movidos para `onIniciarContagem` e `reiniciarPartida`; imagens e status da jogada revelada permanecem até a próxima rodada/reinício. Verificação: 3 rodadas com jogadas distintas (`papelreal.png`/`pedrareal.png`/`tesourareal.png` correspondentes a Papel/Pedra/Tesoura, `naturalWidth=89`), 36 combinações sem scroll/clipping/erros, 64/64, `node --check` OK, CRLF/BOM, HEAD `fa1265c`, stage vazio, sem commit/push. Arquivos finais: `JKP.html` `C9166E3A…`, `JKP.js` `96DFB33D…`, `JKP.css` `6A0D2533…`, `README.md` `0BDDAA28…`. **Aprovação humana (2026-12-30):** `CONFIRMO A F11`; **commit `389a868` + push `fa1265c..389a868 main -> main` concluídos**; F11 **APROVADA**. **Histórico F11 (versões anteriores superadas):** Usuário informou: *"apareceu somente a bençao / maldiçao faltou a pedra ou papel ou tesoura"* — a interpretação anterior (substituir a imagem pelo texto) estava incorreta. Correção aplicada na própria F11 (sem nova fase): **a imagem de pedra/papel/tesoura permanece visível** e o **nome do efeito selecionado aparece logo abaixo**, sem ícones. Arquivos finais: `JKP.html` `C9166E3A…`, `JKP.js` `96DFB33D…`, `JKP.css` `6A0D2533…`, `README.md` `0BDDAA28…`. Verificação: 64/64, `node --check` OK, 36 combinações estado×viewport (desktop sem scroll/clipping e desvio 0,00; sem overflow horizontal; imagens `visibility:visible` na resolução/FIM; 0 erros de console), CRLF/UTF-8 sem BOM, sem commit/stage/push. Aguarda checklist manual do usuário e autorização separada de commit/push. **Histórico F11 (versões anteriores superadas):** 1ª rodada Revisor REPROVADO (M1 duplicação literal; B1 estados não medidos; B2 cabeçalho); correção 1/2 (`nomeEfeitoSelecionado`, 36 medições); 2ª rodada Revisor + Crítico APROVADOS; depois feedback visual do usuário levou à correção pós-aprovação (imagem visível + nome abaixo, sem `.ocultaNaRevelacao`, funções `exibirEfeitoAbaixoDaImagem`/`limparEfeitoAbaixoDaImagem`).

**Situação F10 (2026-12-28): F10_APROVADA_TECNICAMENTE.** **Parte 1 (OpenCode):** `#faixaSelecao` em `.tela` logo após `.elementosTela`/`.grupoElementos` (abaixo dos dois blocos) e antes de `#painelEstado`; `#selecaoEfeitos` montado em `#faixaSelecao` (fora de `#botaoVoltar`); estilos inline visuais removidos; `JKP.html` `B813E49FDD40B4C2…` (109 linhas), `JKP.js` `5841A3D56641FB3F…` (624 linhas). **Parte 2 (FCC):** `JKP.css` final com 655 linhas, 12.768 B, CRLF 655/655, SHA `8410F287BF9D8B0E…`, sem `overflow:hidden` — `.cartaoEfeito` no padrão de `.blocoElementos` (`#222222`, `border-radius:10px`, `padding:20px`, 300px no desktop; 140 px em 480/375; 144 px em 320), `#efeitosLista` em linha centralizada, `#tituloSelecao`/indicadores estilizados, `#avisoServidor:empty{display:none}`, desktop `@media (min-width:769px)` com `.tela` em coluna centralizada, header 64px, e correções de overflow horizontal nas media queries 768/480/320; `README.md` com parágrafo "Layout da partida (Fase 10)". A entrega inicial do FCC e a correção 1 foram reprovadas na medição do Coordenador (conteúdo cortado por `overflow:hidden`; overflow horizontal em 768/480/375/320) e a correção 2 falhou na seleção (`.tela` em linha) — sanadas na correção 2 + complemento. **Pareceres:** 1ª rodada: Revisor APROVADO, Crítico REPROVADO (A1: blocos/contador +76 px à direita em desktop por `#avisoServidor` vazio como item flex com `space-around`; M1: regra `.cartaoEfeito{width:140px}` em `@media (max-width:480px)` morta por vir antes da base). Correção 3 (rodada 1/2 após pareceres, somente `JKP.css`) aplicada e remedida; 2ª rodada: **Revisor APROVADO + Crítico APROVADO**, critérios 1–6 satisfeitos. **Verificação final (Edge headless + CDP):** em 1280×720 e 1366×768 `scrollHeight = innerHeight` e `scrollWidth = clientWidth` em inicial, contagem, seleção, cartão lido, resultado e FIM, nada fora da viewport, sem clipping; blocos/contador/faixa centralizados com desvio 0,00; cartões 300×87 (`#222`, raio 10, padding 20); 768/480/375/320 sem overflow horizontal; 0 erros de console; Tab/Espaço/Enter reais e `:focus-visible` OK; contraste mínimo 6,18:1 (≥ 4,5:1); `node --test` **64/64**; `node --check` OK; `ciclo-rodada.mjs`, `jogo-logica.mjs` e `testes/` intocados; sem commit/stage/push. **Pendente:** checklist manual do usuário (critério de aceitação humana) e autorização explícita e separada de commit/push (F9 + F10 + metadados/relatórios). `relatorios/F10-entrega-FCC.md` (criado pelo FCC fora do escopo, da 1ª entrega) é artefato superado e não integra o relatório oficial.

**Início da F10 (2026-12-28):** mensagens do usuário: *"a seleçao de maldiçoes e bençaos devem ser selecionados pelos mesmos botoes da@pasted-image-1.png centralize a ui e ux"* e *"a tela nao deve ter scrool e numa faixa central abaixo dos dois blocos"* — autoriza a Fase 10 no modelo padrão de **2 implementadores** (Parte 1 = OpenCode: `JKP.html`, `JKP.js`; Parte 2 = FCC: `JKP.css`, `README.md`), com Revisor e Crítico em sessões próprias, nessa ordem. Tentativa 1. Integridade inicial: HEAD **`fa1265c`** (= `origin/main`), stage vazio, `node --test` **64/64 exit 0**, `node --check` `JKP.js`/`ciclo-rodada.mjs` exit 0, baseline `git status` = 9 ` M` (F9) + 9 `??` preservados; hashes: `JKP.html` `084C9ECDD9449C85…`, `JKP.js` `9621D7158389EFD2…`, `JKP.css` `17CEF3D0B83D4BE1…`. Artefato: `relatorios/F10-tentativa-1.md`.

## Fase 11 — Exibição do efeito selecionado no fim da rodada

**Mensagem autorizadora do usuário (2026-12-29):** *"pode iniciar a f11"*, após especificar: *"ta legal no geral o jogo so falta aparecer no final apareceer a imagem de o que a pessoa selecionou"* e *"1. deve aparecer no mesmo lugar onde aparece tesoura pedra e papel, segundo nao deve aparecer os efeitos con icones somente as opçoes pedra papel e tesoura"*.

**Objetivo:** ao final da rodada (resolução), **junto com a imagem de pedra/papel/tesoura** (`#imagemDinamica1` e `#imagemDinamica2`, dentro de cada `.blocoElementos`), passa a ser exibido **o que cada pessoa selecionou como efeito (bênção/maldição), em texto** — **sem ícones de efeito**, **sem substituir nem ocultar a imagem da jogada**; as únicas imagens do jogo continuam sendo `pedrareal.png`, `papelreal.png` e `tesourareal.png` (e o estado coberto via CSS/texto). O texto do efeito selecionado deve ser visível a todos no fim da rodada, sem duplicar/confundir com o slot `#habilidadesJogador1/2`, mantendo o layout centralizado da F10 e **sem scroll** em 1280×720 e 1366×768.

| Parte | Responsável | Escopo |
|---|---|---|
| **Parte 1** | Implementador 1 (OpenCode) | `JKP.html` + `JKP.js`: exibir o nome/texto do efeito selecionado por P1 e P2 logo abaixo da imagem da jogada (mantendo a imagem visível) ao resolver a rodada; manter o estado coberto (segredo) antes da revelação, a lógica B1 (`ciclo-rodada.mjs`), `jogo-logica.mjs`, os 64 testes, ARIA e teclado |
| **Parte 2** | Implementador 2 (FCC) → Coordenador (autorização opção 2) | `JKP.css` + `README.md`: estilizar o texto do efeito selecionado abaixo da imagem (mesmo padrão dos blocos, sem ícones, contraste ≥ 4,5:1), preservando centralização, sem scroll em desktop e sem overflow horizontal em 768/480/375/320 px |

**Critérios de aceitação mensuráveis:**
- `node --test` **64/64 exit 0**; `node --check` em `JKP.js` e `ciclo-rodada.mjs` exit 0; `ciclo-rodada.mjs`, `jogo-logica.mjs` e `testes/` intocados.
- Ao resolver a rodada, **a imagem de pedra/papel/tesoura permanece visível** e **logo abaixo aparece o efeito selecionado em texto** (nome do efeito, sem ícone); antes da resolução o segredo da jogada coberta é preservado; nenhum ícone novo de efeito é adicionado; as imagens de pedra/papel/tesoura permanecem as opções do jogo.
- Sem scroll e sem cortar conteúdo em 1280×720 e 1366×768 (inicial, contagem, seleção, resolução e FIM); sem overflow horizontal em 768/480/375/320 px; centralização desvio 0,00; contraste ≥ 4,5:1; `:focus-visible` e Tab/Enter/Espaço preservados; 0 erros de console; CRLF/UTF-8 sem BOM; sem commit/stage/push.
- Revisor e Crítico em sessões próprias, nesta ordem; até 2 rodadas de correção por tentativa; checklist manual do usuário e autorização separada de commit/push.

**Início da F11 (2026-12-29):** autorização `pode iniciar a f11` com antecessora `F10_APROVADA_TECNICAMENTE`. Integridade inicial: HEAD `fa1265c` (= `origin/main`), stage vazio, `node --test` **64/64 exit 0**, `git status` = 10 ` M` + 10 `??`, hashes `JKP.html` `B813E49FDD40B4C2…`, `JKP.js` `5841A3D56641FB3F…`, `JKP.css` `8410F287BF9D8B0E…`. Artefato: `relatorios/F11-tentativa-1.md`.

---

## Fase 12 — Auditoria completa de UX/UI do jogo

**Mensagem autorizadora do usuário (2026-12-30):** *"AGORA FAÇA UMA AUDITORIA DO UX E UI DE TODO O JOGO"*, após `CONFIRMO A F11`, `OK PODE FAZER O COMMIT` e `PODE FAZER O PUSH`.

**Objetivo:** auditar **somente leitura** toda a interface e experiência do jogo THE DUEL (`index.html`, `duel.html`, `duel.css`, `duel.js`, `style.css`, `script.js`, `ajuda.html`, `ajuda.css`, `JKP.html`, `JKP.css`, `JKP.js`, `ciclo-rodada.mjs`, `jogo-logica.mjs`), sem alterar código nem commitar/pushar. Avaliar: layout/centralização e responsividade (320–1366+), scroll/overflow/clipping, contraste WCAG ≥ 4,5:1, foco visível e navegação por teclado, ARIA/leitores de tela, estados de erro/aviso (inclusive imagens quebradas), consistência visual entre telas, clareza das instruções e feedback ao jogador, acessibilidade de botões/alvos, e coerência com os requisitos aprovados de F7–F11. Entregar lista priorizada de achados (bloqueante/alto/médio/baixo/informativo) com arquivo:linha, evidência mensurável quando aplicável e recomendação concreta — **sem implementar**.

**Critérios:** nenhuma alteração de arquivos do jogo nem de configuração; `node --test` 64/64 preservado; HEAD `389a868` (= `origin/main`); relatório em `relatorios/F12-tentativa-1.md`; Revisor e Crítico em sessões próprias, nesta ordem; nenhuma próxima fase de implementação aberta sem pedido e autorização específicos do usuário.

**Início da F12 (2026-12-30):** autorização `AGORA FAÇA UMA AUDITORIA DO UX E UI DE TODO O JOGO` com antecessora `F11 APROVADA`. Integridade: HEAD `389a868`, `origin/main` `389a868`, `node --test` 64/64, status: 2 ` M` (`PLANO.md`, `relatorios/F11-tentativa-1.md` — registro da aprovação humana após o push) + 3 `??` (`servidor-local.mjs`, `relatorios/audit-medicoes.mjs`, `relatorios/F10-entrega-FCC.md`). Artefato: `relatorios/F12-tentativa-1.md`.

**Auditoria F12 concluída (2026-12-30):** Revisor **APROVADO** (2ª rodada) + Crítico **APROVADO** (sessões próprias, apenas leitura). 20 achados identificados, 0 BLOQUEANTE, 3 ALTO, 7 MÉDIO, 8 BAIXO, 2 INFORMATIVO. F12 **APROVADA_TECNICAMENTE**.

---

## Fase 13 — Game Classic: Estilo retro 16-bit (opcional)

**Mensagem autorizadora do usuário (2026-12-30):** *"vou querer o game classic"* — escolha de tema visual após auditoria.

**Objetivo:** aplicar o tema **"Game Classic"** (identidade retro 16-bit) a todo o jogo, mantendo a estrutura existente. Paleta: preto puro `#000`, vermelho `#d10000`, verde HP `#00ff4c`, ciano neon. Tipografia monospace (Courier New) para reforçar o clássico. Botões com bordas brancas, efeitos de sombra e transformação.

**Escopo:**  
| Arquivo | Alterações |
|---------|------------|
| `style.css` | Novo tema completo para HOME |
| `DUELO_GAME/duel.css` | Estilo retro para tela de nomes |
| `DUELO_AJUDA/ajuda.css` | Consistência visual do modo ajuda |
| `DUELO_JKP/JKP.css` | Partida com tema clássico 16-bit |
| `script.js` | Hover `#ff0000` → `#d10000` (conserto 4,00:1 → 5,66:1) |

**Critérios de aceitação:**  
- Cores WCAG ≥ 4,5:1 em todo elemento  
- Fonte `Courier New` com fallback monospace  
- Botões com `:active { transform: translateY(2px) }`  
- Zero alterações no HTML/JS lógica  
- `node --test` 64/64 preservado  

**Sugestão de implantação:** usar CSS custom properties (`:root { --vermello: #d10000; --preto: #000; --branco: #fff; --verde: #00ff4c; --fuente: 'Courier New', monospace; }`) e substituir gradualmente.

---

## Fase 14 — Higiene de estilos e consistência visual (F13-F16)

**Objetivo:** consolidar os achados médios e baixos da auditoria F12 sobre estilos (M1, M4, M5, M6, M7, B1–B8) em um lote de melhoria visual.

| # | Tarefa | Arquivo |
|---|--------|---------|
| F13.1 | Padronizar fontes e fallback | todos `.css` |
| F13.2 | Corrigir hover `script.js` 4,00:1 | `script.js:18,26` |
| F13.3 | Ajustar links de menu 17→24px | `style.css`, `jkp.css`, `ajuda.css` |
| F13.4 | Unificar padding base | `body{margin:0}` |
| F14.1 | Corrigir overflow 320px | `duel.css` |
| F14.2 | Limpar código morto JKP.js | `teclasPressionadas`, `durat`, `ESTADO_AGUARDANDO_INICIO` |
| F14.3 | Ajustar borda hover cartões | `JKP.css:382-385` (`#ffd700` → `#666`) |
| F14.4 | Limpar `#contagem` no FIM | `JKP.js:561-568` |

**Critérios:** todas as recomendações de F12 executadas, sem regressão, `node --test` 64/64.

---

## Solicitação de auditoria + plano de atualizações (2026-12-26)

**Mensagem do usuário:** *"ok quero que faça um plano de atualizaçao deste jogo. antes, faça uma auditoria completa apontando possiveis problemas na ux na ui e melhorias em algumas mecanicas do jogo... adicione um botao para iniciar a partida e uma tecla tambem / ao clicar inicia um timer de 3 segundos / nenhum dos dois jogadores veem o que cada um colocou somente quem clicou sabe / depois vem a seleçao de bençao e maldicoes / aparece 3 delas sorteadas aleatoriamente onde vc LÊ O que ela faz clicando 1 vez e seleciona ela clicando 2 vezes / as maldiçoes e bençaos na partida sao visiveis a todos / para a proxima rodada a mesma tecla deve iniciar / obs: essa auditoria inicial deve ser feita inteiramente pelo fcc e so revisada pelo open code, para melhor desempenho, cria metricas e coisas que o fcc devaa trazer para concluir a soliciataçao servindo como teste tambem."*

**Regime:** auditoria e métricas **inteiramente pelo FCC** (`fcc-claude`), **revisão somente pelo OpenCode**; nenhuma implementação autorizada nesta solicitação (o plano de atualizações é proposta para aprovação futura). Artefatos: `relatorios/AUDITORIA-F8.md` (FCC) + `PLANO-ATUALIZACOES.md` (proposta fracionada em 2 partes por fase, conforme a regra desde a F6). **Decisão arquitetural pendente do usuário:** sigilo real entre jogadores no mesmo navegador vs privacidade por etapa (ver auditoria).

---

## Solicitação de auditoria + plano de atualizações (2026-12-26)

**Mensagem do usuário:** *"ok quero que faça um plano de atualizaçao deste jogo. antes, faça uma auditoria completa apontando possiveis problemas na ux na ui e melhorias em algumas mecanicas do jogo... adicione um botao para iniciar a partida e uma tecla tambem / ao clicar inicia um timer de 3 segundos / nenhum dos dois jogadores veem o que cada um colocou somente quem clicou sabe / depois vem a seleçao de bençao e maldicoes / aparece 3 delas sorteadas aleatoriamente onde vc LÊ O que ela faz clicando 1 vez e seleciona ela clicando 2 vezes / as maldiçoes e bençaos na partida sao visiveis a todos / para a proxima rodada a mesma tecla deve iniciar / obs: essa auditoria inicial deve ser feita inteiramente pelo fcc e so revisada pelo open code, para melhor desempenho, cria metricas e coisas que o fcc devaa trazer para concluir a soliciataçao servindo como teste tambem."*

**Regime:** auditoria e métricas **inteiramente pelo FCC** (`fcc-claude`), **revisão somente pelo OpenCode**; nenhuma implementação autorizada nesta solicitação (o plano de atualizações é proposta para aprovação futura). Artefatos: `relatorios/AUDITORIA-F8.md` (FCC) + `PLANO-ATUALIZACOES.md` (proposta fracionada em 2 partes por fase, conforme a regra desde a F6). **Decisão arquitetural pendente do usuário:** sigilo real entre jogadores no mesmo navegador vs privacidade por etapa (ver auditoria).

---

## Resumo de dependências e autorizações

```
F1 → F2 → F3 → F4 → F5 → F6 → F7   (ordem obrigatória)
                      ↑
              testes em F3/F4 usam node:test (sem instalação)
              
Autorizações pendentes do usuário:
  • Checklist manual da F7 (7.4 — validação humana, critério de aceitação)
  • Commit da F7 + metadados F6.5 (`PLANO.md` + `relatorios/F6-tentativa-1.md`) — pedir autorização separada
  • Push da F7 — pedir autorização separada depois do commit
  • Decisão sobre o auxiliar fora do repo `automacoes-codex/relatorios/F7-tentativa-2.md` (manter ou remover)
  • Nenhuma da F6 (commit `2b0e212` e push executados com autorização em 2026-12-24)
  • Qualquer instalação de dependência futura (se houver) — hoje nenhuma necessária
```

**Esforço estimado:** F1–F2 pequenas (horas); F3–F4 médias (o corpo do jogo); F5–F7 pequenas–médias.
