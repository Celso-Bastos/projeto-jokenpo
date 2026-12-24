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
| 6 — Higiene do repositório | ✅ APROVADA_TECNICAMENTE (Revisor + Crítico; 1 rodada de correções, só no `README.md`, 0 em código — 6.5 commit e 6.6 push pendentes de autorização) | 1 | [F6-tentativa-1](relatorios/F6-tentativa-1.md) |
| 7 — Polimento e entrega | PENDENTE | — | — |

**Autorização da F5:** 2026-12-23 · mensagem do usuário: *"sim, continue ativo e vamos prosseguir com o projeto de finalizaçao do jogo ok?"* — F4 aprovada por Revisor e Crítico; F5 iniciada na ordem obrigatória (Implementador → Revisor → Crítico). Integridade inicial registrada: `JKP.js` SHA-256 `3A33B82E…C48CF0`, `jogo-logica.mjs` `5723C031…E2FFF84`, `git status` = baseline conhecida (4 ` M` + untracked conhecidos), nenhum commit.

**Autorização de escopo — dois implementadores:** 2026-12-24 · mensagem do usuário: *"divida as proximas atualizaçoes em 2 partes sempre, uma para o implementador 1 e uma para o implementador 2 o fcc. verifique agoras e ele esta funcionando corretamente"* — FCC (`fcc-claude`, Claude Code 2.1.357) verificado funcionando em 2026-12-24 (API `/v1` OK, 86 modelos, teste ponta-a-ponta `FUNCIONANDO`, escrita real em pasta de teste); regra válida a partir da próxima atualização (F6).

**Início da F6:** 2026-12-24 · mensagem do usuário: *"ok pode fazer a fasee 6 de acordo com o que disse do planejamento de 2 implementadores"* — tentativa 1. Escopo dividido: Parte 1 = Implementador 1 (OpenCode): remoções 6.1–6.3 + backlog `(→F6)` (`ajuda.js` 0 B sem referências; regra `.hidden` não usada em `duel.html:9`) + `.gitignore`; Parte 2 = Implementador 2 (FCC): `README.md`. Commit (6.5, mensagem convencional) e push (6.6) ficam para autorização separada. Integridade inicial: HEAD `7bc56cd`; `git status` = baseline conhecida (4 ` M` + `PLANO.md`, `jogo-logica.mjs`, `relatorios/`, `testes/` untracked); hashes dos alvos: zip `6DA83D84…B2175` (1.287.861 B), log `DB0E6B5C…0AB071` (325 B), `teste.html` `E3B0C442…B855` (0 B), `ajuda.js` `E3B0C442…B855` (0 B); nenhum commit, nenhum stage.

**Aprovação da F6:** 2026-12-24 · Revisor **APROVADO** (condição (a)–(f) executada e confirmada) e Crítico **APROVADO** (auditoria independente do `README.md` linha a linha × código — nenhuma afirmação falsa). 1 rodada de correções (limite 2), toda de conteúdo no `README.md`, 0 em código: `relatorios/` no diagrama, comando Python "na raiz do repositório", nomes reais dos relatórios (`F1-tentativa-1.md`…`F6-tentativa-1.md`). Verificações: `node --test` **47/47** (3×, exit 0), stage vazio, HEAD `7bc56cd` sem commits, hashes `duel.html` `E8E65628…D02B`, `.gitignore` `5CB05BDA…FFB3`, `README.md` final `22AB6D74…F57A` (5.860 B). Achados não-bloqueantes registrados para F7: `.vscode/` rastreado fora do diagrama do README, divergência setas × `I/J/L` (`ajuda.html:38` × `JKP.js:340-350`), `preventDefault` sensível a Shift (`JKP.js:312`). **Pendências de autorização:** 6.5 commit e 6.6 push. Teste manual da §7 do relatório (Live Server + conferir o README) disponível ao usuário.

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

## Resumo de dependências e autorizações

```
F1 → F2 → F3 → F4 → F5 → F6 → F7   (ordem obrigatória)
                      ↑
              testes em F3/F4 usam node:test (sem instalação)
              
Autorizações pendentes do usuário:
  • F6: commit (6.5, mensagem convencional) — pendente
  • F6: push (6.6) — pendente (separado do commit)
  • Qualquer instalação de dependência futura (se houver) — hoje nenhuma necessária
```

**Esforço estimado:** F1–F2 pequenas (horas); F3–F4 médias (o corpo do jogo); F5–F7 pequenas–médias.
