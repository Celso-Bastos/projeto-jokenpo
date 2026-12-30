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
| T | Iniciar rodada (mesma tecla para cada ciclo) | — |

**Timer (contagem de início):** tecla **T** (ou botão "Iniciar rodada") inicia a contagem de 3 segundos (00:03 → 00:00), exibida no contador da tela da partida. Apenas uma contagem por vez; pressionar T durante a contagem não a reinicia.

## Novo ciclo de rodada (Fase 8 — Modelo B1)

Os dois jogadores selecionam **ao mesmo tempo na mesma tela** (P1 = W/A/D, P2 = I/J/L).

1. **Iniciar rodada:** pressione **T** ou clique em **Iniciar rodada**. Inicia o timer de 3 segundos.
2. **Jogada coberta:** durante a contagem, cada jogador registra sua jogada (pedra/papel/tesoura), mas a escolha fica **coberta** na UI (estado neutro "jogada registrada ✓") até ambos confirmarem — nenhum jogador vê a escolha do oponente antes da revelação simultânea.
3. **Seleção de efeitos:** aparecem **3 efeitos sorteados aleatoriamente**. Clique **1 vez** para ler o que o efeito faz; clique **2 vezes** para selecioná-lo. Não usar duplo clique nativo.
4. **Revelação e resolução:** as jogadas são reveladas juntas, o dano é calculado (base −2 na vitória, 0 no empate, mais efeitos ativos) e o feedback é exibido.
5. **Próxima rodada:** a mesma tecla **T** (ou o botão) inicia o próximo ciclo.

**Auxílios de interface (F9):** `#indicadorVez` mostra quem já jogou e de quem é a vez de escolher efeito; `#placarPersistente` mantém o placar visível o tempo todo; os slots de efeitos começam com "Nenhum efeito sorteado ainda — inicie a rodada com T."; setas/espaço/PageUp não rolam a página durante a partida (Tab continua navegando); os cartões de efeito são acessíveis por Tab + Enter/Espaço; voltar ao menu durante uma partida em curso pede confirmação; botões de navegação travam contra clique duplo; a interface se adapta a telas de 320 px.

**Layout da partida (Fase 10):** a seleção de efeitos fica na faixa central `#faixaSelecao`, abaixo dos dois blocos de jogador, com os 3 cartões `.cartaoEfeito` em linha centralizada (`#efeitosLista`). Cada cartão usa o mesmo padrão visual do bloco de jogador (`background-color:#222222`, `border-radius:10px`, `padding:20px`); borda `#444` (padrão), `#ffd700` (efeito lido) e `#00ff4c` (selecionado). A tela da partida é centralizada e sem scroll em desktop (1280×720 e 1366×768), mantendo adaptação sem overflow horizontal em 768/480/320 px.

**Exibição do efeito selecionado (Fase 11):** ao resolver a rodada, o nome do efeito (bênção ou maldição) escolhido por cada jogador aparece em texto **junto com** a imagem da jogada (pedra, papel ou tesoura), logo abaixo dela e sem ícones; o texto some ao iniciar a próxima rodada ou reiniciar a partida.

## Regras

- **Vida**: cada jogador começa com **10 pontos de vida (PV)**.
- **Dano base**: quem vence a rodada faz o oponente perder **2 PV**. Empate: **0 de dano**.
- **Vitória da partida**: zerar a vida do oponente (PV ≤ 0). O jogo exibe o vencedor e o placar final de rodadas; o botão "Jogar novamente" reinicia vidas e placar sem recarregar a página.
- **Placar de rodadas**: cada rodada vencida soma 1 ponto ao placar do jogador que venceu.

### Efeitos selecionados a cada rodada (6 efeitos)

Após registrar as jogadas, são sorteados **3 efeitos distintos** entre os 6 abaixo (bênçãos e maldições). Cada jogador **lê** um efeito com o 1º clique e o **seleciona** com o 2º clique (vez de P1 e depois P2); cada um escolhe **1 efeito** dentre os 3, que pode ser bênção ou maldição. Os efeitos selecionados ficam **visíveis a todos** nos slots da tela da partida e no feedback. Efeitos de empate valem apenas em empate; efeitos de vitória/derrota valem apenas no resultado correspondente. Os efeitos dos dois jogadores somam na mesma rodada. Um efeito que "sofre menos" reduz o dano recebido, mas nunca cura (o dano nunca fica negativo).

**Bênçãos**

- **Força**: se vencer, causa **+1** de dano ao oponente.
- **Escudo abençoado**: se perder, sofre **−1** de dano do oponente.
- **Sorte**: se empatar, causa **1** de dano ao oponente.

**Maldições**

- **Sacrifício**: se vencer, causa **+3** de dano ao oponente e sofre **−1** de dano.
- **Escudo amaldiçoado**: se perder, sofre **+1** de dano do oponente e causa **2** de dano ao oponente.
- **Maldição do azar**: se empatar, causa **4** de dano ao oponente; caso contrário (vitória ou derrota), sofre **2** de dano.

Os efeitos selecionados de cada jogador aparecem nos slots de efeitos da tela da partida e permanecem visíveis até o início da próxima rodada; o feedback da rodada lista quais efeitos agiram.

## Estrutura do repositório

```
.
├── README.md
├── PLANO.md
├── .gitignore
├── .vscode/
│   └── settings.json  # Live Server (porta 5501)
├── relatorios/
│   ├── F1-tentativa-1.md
│   ├── F2-tentativa-1.md
│   ├── F3-tentativa-1.md
│   ├── F4-tentativa-1.md
│   ├── F5-tentativa-1.md
│   ├── F6-tentativa-1.md
│   ├── F7-tentativa-1.md
│   ├── F8-tentativa-1.md
│   ├── F8-tentativa-2.md
│   └── F9-tentativa-1.md
├── testes/
│   ├── jogo-logica.test.mjs
│   ├── efeitos.test.mjs
│   ├── ciclo-b1.test.mjs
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
        ├── ciclo-rodada.mjs  # máquina de estados pura do ciclo B1, sem DOM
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

Isso executa os **64 testes**:

- `testes/jogo-logica.test.mjs` — Fase 3: lógica pura (15 testes)
- `testes/efeitos.test.mjs` — Fase 4: bênçãos e maldições (32 testes)
- `testes/ciclo-b1.test.mjs` — Fase 9: máquina de estados, timer 3 s, seleção de efeitos e acessibilidade do ciclo B1 (17 testes)

Os arquivos `testes/fluxo-jogo.smoke.mjs` e `testes/guarda-localstorage.smoke.mjs` são testes de fumaça que não entram no `node --test`; rode-os individualmente com `node testes/<arquivo>.mjs`.
