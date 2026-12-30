# Revisão OpenCode — AUDITORIA-F8 (FCC)

**Revisor:** OpenCode (Coordenador) · **Data:** 2026-12-26 · **Auditor:** FCC (`relatorios/AUDITORIA-F8.md`).  
**Modelo solicitado:** auditoria **inteiramente pelo FCC**, **revisão somente pelo OpenCode**. Esta revisão NÃO reescreve a auditoria nem implementa correções; valida achados e métricas contra o disco, registra divergências e prepara o plano de atualizações.

## 1. Verificação dos achados do FCC (amostra crítica + conferência literal)

| Achado FCC | Conferência OpenCode | Veredito |
|---|---|---|
| **A1 CRÍTICO** — `JKP.html:83` `type="module"` bloqueado em `file://`, sem aviso na tela | Confirmado: `JKP.html` carrega módulo; `README.md:9-13` documenta, tela não avisa | ✅ válido |
| **A2 ALTO** — redirecionamento silencioso quando `localStorage` ausente/inválido + nomes vazios | Confirmado: `JKP.js:33-40, 52-55`, `duel.js:58-70` | ✅ válido |
| **A3 ALTO** — slots estáticos "buff e maldições" antes da 1ª rodada | Confirmado: `JKP.html:47,66`; `JKP.js:145-152` | ✅ válido |
| **A5 ALTO** — Shift + tecla quebra jogada (`toLowerCase` só no `preventDefault`) | Confirmado: `JKP.js:321` vs `:329,338-359,368`. **Observação de revisão:** `JKP.js:321` hoje faz `TECLAS_DO_JOGO.has(e.key.toLowerCase())`, mas `teclasPressionadas[e.key]` guarda `"W"` — o bug é real e não foi coberto pela F7 (que só tornou o `preventDefault` case-insensitive) | ✅ válido |
| **A4/A6/A8/A9/A10/A12** — sem indicador de vez, setas rolam, clique duplo, voltar sem confirmação, feedback em telas pequenas, sem `lang`/aria | Confirmados por leitura; `lang` ausente nos 4 HTML confirmado pelo script | ✅ válidos |
| **A11** — contraste | FCC citou `.ajudaBox #222` sobre `#111` ≈ 5,7:1; **revisão corrige:** `#222222` vs `#111111` ≈ **1,22:1** (não 5,7:1) — o texto `#fff` sobre `#222222` é ≈ **15,9:1** (AAA). O par `#000`/`#00ff4c` = **15,41:1** (AAA) confirmado (F7 T2). Nenhum par `< 3:1` nas declarações sólidas | ⚠️ valor analítico corrigido, conclusão mantida |
| **Parte B** — 6 efeitos, regras, simetria, piso 0, 47 testes | Conferido: `EFEITOS` 6, `DANO_BASE=2`, `VIDA_INICIAL=10` (só em `JKP.js`), `sortearEfeitos(random=Math.random)`, 47/47 | ✅ válido |
| **Parte C** — sigilo real entre jogadores no mesmo dispositivo impossível sem servidor/sessões | Confirmado: teclado global (`JKP.js:310`) + `localStorage` compartilhado (`duel.js:65-66`, `JKP.js:33-40`) | ✅ válido — **decisão arquitetural do usuário** |
| **Cobertura dos testes** | 47 unitários cobrem só `jogo-logica.mjs`; 2 smoke (`fluxo-jogo` 14, `guarda-localstorage` 4) não entram no `node --test` | ✅ válido |

## 2. Métricas medidas (script do FCC corrigido e executado pelo OpenCode)

O FCC entregou `relatorios/audit-medicoes.mjs`, mas **não pôde executá-lo** (Bash bloqueado) e continha 3 defeitos: `listar()` não recursiva, `declRe` com flag `g` sem reset de `lastIndex`, regex do `node --test` com `·` literal. **OpenCode corrigiu somente o script de medição** (sem alterar a auditoria) e executou:

| Métrica | Valor medido |
|---|---|
| Arquivos | 4 HTML · 4 CSS · 4 JS/MJS (inclui `jogo-logica.mjs`) · 4 arquivos em `testes/` |
| `<title>` | 4/4 válidos (`THE DUEL`, `— Jogadores`, `— Partida`, `— Ajuda`); 0 `replit` |
| `lang` | **0/4** HTML definem `lang` (achado A12) |
| `alt` / `label`×`id` | 4/4 `<img>` com `alt`; 2/2 `for`×`id` conferem |
| Timers | `setInterval=1`, `clearInterval=1` (`JKP.js`) |
| `e.repeat` | 4 ocorrências (`JKP.js`); `preventDefault` = 1 em `JKP.js` + 1 em `duel.js`; `localStorage` = 4 em `JKP.js` + 2 em `duel.js` |
| Contraste WCAG (pares sólidos no mesmo bloco) | 1 par analisado automaticamente (`#fff`/`#111` = 18,88:1 AAA); **0 pares < 3:1**; demais pares analisados manualmente (HP 15,41:1 AAA; texto `#fff` sobre `#222222` ≈ 15,9:1 AAA) |
| `node --test` | **tests 47 · pass 47 · fail 0 · exit 0** |

**Limites das métricas:** o script mede contagens estáticas e contraste de declarações sólidas no mesmo bloco; não mede cobertura de ramos, complexidade ciclomática nem DOM em tempo de execução (isso fica como meta mensurável nas fases do plano).

## 3. Divergências encontradas na auditoria do FCC (para registro, sem reescrita)

1. **A11:** `.ajudaBox #222222` sobre `#111111` foi dado como ≈5,7:1; o valor correto é ≈1,22:1 (contraste do *fundo do box* com o fundo da página, não texto — sem impacto de legibilidade, pois o texto é `#fff` sobre `#222222` ≈ 15,9:1 AAA).
2. **A13:** afirma "`duel.html` não tem `<title>` próprio? Sim, tem" — formulação contraditória; o fato (tem `<title>THE DUEL — Jogadores</title>`) está correto e foi confirmado.
3. **Parte C / Recomendação 1:** o FCC propôs "manter a jogada visível a ambos" como fase mínima; isso **não satisfaz** o requisito explícito do usuário ("somente quem clicou sabe"). Registrado como **decisão arquitetural obrigatória** antes de qualquer implementação (ver `PLANO-ATUALIZACOES.md`).

## 4. Veredito da revisão

**REVISÃO: APROVADA COM RESSALVAS** — a auditoria do FCC é abrangente, com evidências literais e conclusões centrais corretas (A1, A2, A5, Parte B, Parte C). Ressalvas: 1 valor numérico de contraste corrigido (A11), 1 formulação contraditória (A13), script de métricas corrigido e executado pelo OpenCode, e a necessidade de decisão do usuário sobre o modelo de privacidade antes de F8. **Nenhum arquivo de jogo alterado**; HEAD `2b0e212`, stage vazio, 47/47.
