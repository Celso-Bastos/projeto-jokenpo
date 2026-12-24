# Fase 1 — Estabilização crítica — Tentativa 1

**Status:** AGUARDANDO_APROVACAO
**Data:** 2026-12-21
**Executor:** Implementador (subagente)
**Repositório:** `projeto-jokenpo/` (branch `main`)
**Commits de referência:** `7bc56cd` (merge PR #1) — nenhum commit realizado nesta fase.

---

## 1. Escopo executado

Conforme `PLANO.md`, seção "Fase 1" (tarefas 1.1–1.4, na redação exata do prompt do
subagente; a redação do prompt prevalece onde diverge):

| # | Tarefa | Status |
| --- | --- | --- |
| 1.1 | `document.addEventListenerH` → `document.addEventListener` (linha 129) | ✅ |
| 1.2 | `jogadap2` → `jogadaP2` e **mover** a comparação para dentro de `verificarJogadas()` | ✅ |
| 1.3 | `'Pedraa'` → `'Pedra'` (linha 121) | ✅ |
| 1.4 | Zerar `jogadaP1`/`jogadaP2` após a comparação (código comentado em 65-66) | ✅ |
| 1.5 | Resultado da rodada via `alert` (dano/HP fica para a Fase 3) | ✅ (sem dano) |

### Decisões de implementação

- O bloco global `if (jogadaP1 === jogadap2) { vidaP1 += -1; vidaP2 += -1; alert('tomaram dano') }`
  foi **removido** (era o escopo do item 1.2/1.5): rodava 1× no load com `null`,
  referenciava a variável inexistente `jogadap2` (lançava `ReferenceError` e abortava
  o resto do arquivo) e continha lógica de dano, que é escopo da Fase 3.
- A comparação da regra do jokenpô (Tesoura>Papel, Papel>Pedra, Pedra>Tesoura;
  igual = empate) foi adicionada **dentro** de `verificarJogadas()`, após o `alert`
  informativo, com resultado exibido por `alert` (substituto provisório até a Fase 3).
- Após comparar, `jogadaP1 = null; jogadaP2 = null;` são executados (linhas 78-79),
  descomentando e reposicionando o reset que estava comentado.
- Nenhum dano/HP/buff implementado (Fase 3/4). `vidaP1`/`vidaP2` continuam declarados
  (linhas 29-30) para uso futuro.

## 2. Artefatos alterados

| Arquivo | Alteração |
| --- | --- |
| `jogo turno/jogo-de-turno/DUELO_JKP/JKP.js` | 19 inserções, 12 remoções (único arquivo modificado) |

Nenhum outro arquivo foi tocado (`git status` confirma apenas `JKP.js` modificado;
`PLANO.md` segue untracked, do planejador — preservado).

## 3. Comandos executados e saídas

### 3.1 Pré-condições

```
$ git -C projeto-jokenpo status --porcelain
?? PLANO.md
$ git -C projeto-jokenpo log --oneline -1
7bc56cd Merge pull request #1 from Celso-Bastos/master
$ git -C projeto-jokenpo branch --show-current
main
$ node --version
v26.13.1
```

Código de retorno: 0. Árvore limpa antes da edição (apenas `PLANO.md` untracked).

### 3.2 Verificação de sintaxe (obrigatória)

```
$ node --check "projeto-jokenpo/jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"
(ssem saída)
EXITCODE=0
```

**Resultado:** PASSOU — zero erros de sintaxe.

### 3.3 Verificação estática de resíduos (grep)

```
$ grep -E "jogadap2|addEventListenerH|Pedraa" JKP.js
No matches found
```

**Resultado:** PASSOU — não resta nenhuma referência a `jogadap2`, `addEventListenerH`
ou `Pedraa`.

### 3.4 Diff completo (escopo contido)

```
$ git -C projeto-jokenpo diff -- "jogo turno/jogo-de-turno/DUELO_JKP/JKP.js"
 ... | 31 +++++++++++++++++++----------------
 1 file changed, 19 insertions(+), 12 deletions(-)
```

Hunks do diff: (a) substituição do bloco global pelo corpo completo de
`verificarJogadas()` com comparação + reset; (b) `'Pedraa'` → `'Pedra'`;
(c) `addEventListenerH` → `addEventListener`. Nada fora disso.

## 4. Resultados das verificações

| # | Verificação | Resultado |
| --- | --- | --- |
| 1 | `node --check` sem erro de sintaxe | ✅ PASSOU (exit 0) |
| 2a | Sem resíduos `jogadap2` / `addEventListenerH` / `Pedraa` | ✅ PASSOU (grep: 0 ocorrências) |
| 2b | Bloco de comparação dentro de `verificarJogadas()` | ✅ PASSOU — linhas 60-81; comparação nas linhas 65-75, chamada por `verificarJogadas()` no keydown (linha 133) |
| 2c | Jogadas zeradas após a comparação | ✅ PASSOU — `jogadaP1 = null; jogadaP2 = null;` linhas 78-79, dentro do `if (jogadaP1 && jogadaP2)` e após o alert de resultado |
| 2d | Sem `ReferenceError` possível no carregamento | ✅ PASSOU — o único símbolo global inexistente era `jogadap2` (bloco removido). Variáveis globais restantes: `localStorage`, `document`, `jogador1Nome`, `jogador2Nome`, `nomeJogador1/2`, `vidaP1/P2`, `vidaElemento1/2`, `vidaJogador1/2` — todas declaradas no próprio arquivo (linhas 17-43) ou nativas do navegador |
| 3 | Teclas listadas e handler `keyup` registrado | ✅ PASSOU (ver 4.1) |

### 4.1 Ocorrências de teclas no documento

| Tecla | Onde | Efeito |
| --- | --- | --- |
| `t` | keydown, linha 103 | inicia `timerSet` (dívida conhecida: Fase 5 — `setInterval` duplicado) |
| `w` | keydown, linha 109 | P1 = Tesoura + imagem |
| `a` | keydown, linha 112 | P1 = Papel + imagem |
| `d` | keydown, linha 115 | P1 = Pedra + imagem |
| `i` | keydown, linha 121 | P2 = Tesoura + imagem |
| `j` | keydown, linha 124 | P2 = Papel + imagem |
| `l` | keydown, linha 127 | P2 = Pedra + imagem |
| qualquer (keyup) | **linha 136: `document.addEventListener('keyup', ...)`** | reseta `teclasPressionadas[e.key] = false` |

**Handler de `keyup` registrado:** ✅ SIM — `document.addEventListener('keyup', ...)`
na linha 136, corrigido a partir do typo `addEventListenerH` (linha 129 original).

## 5. Critérios de aceitação da Fase 1

- Console sem erros (`TypeError`, `ReferenceError`) ao abrir `JKP.html`:
  verificação **estática** concluída (item 2d); validação em navegador é teste
  manual — ver §7.
- W/A/D e I/J/L registram jogadas; com ambas as jogadas feitas, a comparação
  executa e zera: confirmado por leitura (linhas 109-133 + 60-81); validação
  funcional é teste manual — ver §7.
- Nenhum arquivo fora do escopo alterado: ✅ (`git status`/`diff`).

## 6. Limitações conhecidas (pendências para fases futuras)

1. **Sem dano/HP:** a rodada só mostra o vencedor via `alert`; `vidaP1`/`vidaP2`
   não são alteradas nem exibidas na tela — Fase 3 (3.1-3.5).
2. **Resultado via `alert`** (bloqueia a página) — substituído por feedback visual
   na Fase 3 (3.3).
3. **`timerSet` (tecla `t`):** `timer = duracao, minutos, segundos` usa vírgula
   inválida (linha 87) e `setInterval` nunca é limpo; reinicia a cada keydown —
   Fase 5 (5.1), dívida conhecida já registrada no PLANO.md.
4. **Sem `e.preventDefault()`** e sem filtro de auto-repeat no keydown — Fase 5 (5.2).
5. **Sem guarda de `localStorage`** (pode exibir "null" nos nomes) — Fase 5 (5.3).
6. **Imagens de P2 não são resetadas** entre rodadas — Fase 3 (3.3).
7. Testes automatizados (`node:test`) e módulo puro de lógica — Fase 3 (3.1, 3.5).

## 7. Testes manuais pendentes (para o revisor/coordenador)

1. Abrir `jogo turno/jogo-de-turno/DUELO_JKP/JKP.html` no navegador → DevTools
   Console **sem** `ReferenceError`/`TypeError` no carregamento.
2. Pressionar `w` (ou `a`/`d`) → imagem do P1 aparece; `i` (ou `j`/`l`) → imagem do P2.
3. Com as duas jogadas feitas → dois `alert`s (jogadas + vencedor/empate) e, ao
   confirmar, a rodada zera (nova jogada inicia nova rodada sem recarregar).
4. Conferir as 6 combinações de resultado (3 vitórias P1, 3 de P2) e 1 empate.
5. Soltar as teclas e pressionar de novo → jogada nova registrada (keyup funcional).

## 8. Próxima ação

Encaminhar este relatório ao **Revisor** da Fase 1. Nenhum commit/push será feito
sem autorização específica do usuário (Fase 6).
