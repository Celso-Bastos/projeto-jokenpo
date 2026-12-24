# THE DUEL

Jogo de batalha local para dois jogadores, inspirado em pedra-papel-tesoura. Cada jogador escolhe sua jogada pelo teclado, o vencedor da rodada tira pontos de vida do oponente e quem zerar a vida do adversário primeiro vence a partida. Cada rodada sorteia bênçãos e maldições que alteram o dano causado ou sofrido.

HTML, CSS e JavaScript puro, sem build e sem dependências. O jogo fica na pasta `jogo turno/jogo-de-turno/`.

## Como rodar

### Servidor local é obrigatório para a partida

A tela da partida (`DUELO_JKP/JKP.html`) carrega `JKP.js` como `<script type="module">`, que importa `jogo-logica.mjs`. Navegadores bloqueiam módulos ES quando a página é aberta por duplo clique (`file://`) por causa do CORS, então a partida não carrega sem um servidor local.

O duplo clique funciona apenas nas telas sem módulo (`index.html`, `ajuda.html`, `duel.html`).

### Ponto de entrada

`jogo turno/jogo-de-turno/index.html` — tela HOME do jogo ("THE DUEL"), com os botões INICIAR e AJUDA.

Fluxo de telas:

1. HOME (`index.html`) → **INICIAR** abre `DUELO_GAME/duel.html`.
2. `duel.html` — insira os nomes dos jogadores 1 e 2 e clique em **Pronto** (os nomes são gravados no `localStorage`).
3. A partida abre em `DUELO_JKP/JKP.html`.

### Exemplos de servidor local

**VS Code Live Server**: abra a pasta `jogo turno/jogo-de-turno` e clique em "Go Live"; então abra o `index.html`.

**Python**: execute na raiz do repositório:

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000/jogo%20turno/jogo-de-turno/index.html` (ajuste a porta se usar outra).

## Controles

As teclas do jogo (W, A, D, I, J, L, T) não rolam a página (`preventDefault`), e segurar uma tecla (auto-repeat) é ignorado — apenas a primeira pressão conta; soltar a tecla (keyup) libera a nova jogada.

| Tecla | Jogador 1 | Jogador 2 |
|-------|-----------|-----------|
| W | Tesoura | — |
| I | — | Tesoura |
| A | Papel | — |
| J | — | Papel |
| D | Pedra | — |
| L | — | Pedra |

**Timer (contagem de início):** tecla **T** inicia a contagem de 3 segundos (00:03 → 00:00), exibida no contador da tela da partida. Apenas uma contagem por vez; pressionar T durante a contagem não a reinicia.

> Nota: o texto da ajuda menciona as setas do teclado para o jogador 2, mas o código implementado lê as teclas **I, J e L**.

## Regras

- **Vida**: cada jogador começa com **10 pontos de vida (PV)**.
- **Dano base**: quem vence a rodada faz o oponente perder **2 PV**. Empate: **0 de dano**.
- **Vitória da partida**: zerar a vida do oponente (PV ≤ 0). O jogo exibe o vencedor e o placar final de rodadas; o botão "Jogar novamente" reinicia vidas e placar sem recarregar a página.
- **Placar de rodadas**: cada rodada vencida soma 1 ponto ao placar do jogador que venceu.

### Efeitos sorteados a cada rodada (6 efeitos)

Antes de cada rodada, cada jogador recebe aleatoriamente **exatamente 1 bênção e 1 maldição** (máximo de 1 de cada por jogador por rodada). Efeitos de empate valem apenas em empate; efeitos de vitória/derrota valem apenas no resultado correspondente. Os efeitos dos dois jogadores somam na mesma rodada. Um efeito que "sofre menos" reduz o dano recebido, mas nunca cura (o dano nunca fica negativo).

**Bênçãos**

- **Força**: se vencer, causa **+1** de dano ao oponente.
- **Escudo abençoado**: se perder, sofre **−1** de dano do oponente.
- **Sorte**: se empatar, causa **1** de dano ao oponente.

**Maldições**

- **Sacrifício**: se vencer, causa **+3** de dano ao oponente e sofre **−1** de dano.
- **Escudo amaldiçoado**: se perder, sofre **+1** de dano do oponente e causa **2** de dano ao oponente.
- **Maldição do azar**: se empatar, causa **4** de dano ao oponente; caso contrário (vitória ou derrota), sofre **2** de dano.

Os efeitos ativos de cada rodada aparecem nos slots "buff e maldições" da tela da partida, e o feedback da rodada lista quais efeitos agiram.

## Estrutura do repositório

```
.
├── README.md
├── PLANO.md
├── .gitignore
├── relatorios/
│   ├── F1-tentativa-1.md
│   ├── F2-tentativa-1.md
│   ├── F3-tentativa-1.md
│   ├── F4-tentativa-1.md
│   ├── F5-tentativa-1.md
│   └── F6-tentativa-1.md
├── testes/
│   ├── jogo-logica.test.mjs
│   ├── efeitos.test.mjs
│   ├── fluxo-jogo.smoke.mjs
│   └── guarda-localstorage.smoke.mjs
└── jogo turno/jogo-de-turno/
    ├── index.html            # HOME — ponto de entrada (INICIAR / AJUDA)
    ├── script.js
    ├── style.css
    ├── DUELO_GAME/
    │   ├── duel.html         # tela de nomes dos jogadores (antes da partida)
    │   ├── duel.css
    │   └── duel.js
    ├── DUELO_AJUDA/
    │   ├── ajuda.html        # regras e controles
    │   ├── ajuda.css
    │   └── logo.png
    └── DUELO_JKP/
        ├── JKP.html          # tela da partida (type="module", servidor local obrigatório)
        ├── JKP.js
        ├── jogo-logica.mjs   # lógica pura do jogo, sem DOM
        ├── JKP.css
        └── IMAGENS_JKP/
            ├── pedrareal.png
            ├── papelreal.png
            └── tesourareal.png
```

## Testes

Os testes usam `node:test` nativo — zero dependências, sem instalação.

Na raiz do repositório:

```bash
node --test
```

Isso executa os **47 testes**:

- `testes/jogo-logica.test.mjs` — Fase 3: lógica pura (15 testes)
- `testes/efeitos.test.mjs` — Fase 4: bênçãos e maldições (32 testes)

Os arquivos `testes/fluxo-jogo.smoke.mjs` e `testes/guarda-localstorage.smoke.mjs` são testes de fumaça que não entram no `node --test`; rode-os individualmente com `node testes/<arquivo>.mjs`.
