document.addEventListener('DOMContentLoaded', function () {
  // Inicia o processo de digitação do primeiro texto
  escreverTexto(document.getElementsByClassName('textoDigitado')[0]);

  // Obtém todos os elementos com a classe 'efeitoAparecimento'
  const meusForms = document.querySelectorAll('.efeitoAparecimento');

  // Aguarde 5000 milissegundos (5 segundos) antes de aplicar o efeito de aparecimento
  setTimeout(function () {
    // Itera sobre cada elemento e remove a classe 'escondido'
    meusForms.forEach(function (meuForm) {
      meuForm.classList.remove('escondido');
      meuForm.classList.add('aparecendo');
    });
  }, 5000);
});

// Função para digitar o texto
function escreverTexto(elemento) {
  const textoAlvo = "Olá, não faço ideia de como encontrou este lugar, mas se está aqui sabe o motivo.";
  let index = 0;

  function digitar() {
    elemento.textContent = textoAlvo.slice(0, index);
    index++;

    if (index <= textoAlvo.length) {
      setTimeout(digitar, 50); // Ajuste o intervalo conforme necessário
    } else {
      // Após digitar todo o texto, inicia o processo de digitação do segundo texto
      escreverSegundoTexto(document.getElementsByClassName('textoDigitadoAbaixo')[0]);
    }
  }

  // Inicia o processo de digitação do primeiro texto
  digitar();
}

// Função para digitar o segundo texto
function escreverSegundoTexto(elemento) {
  const textoAlvo = "Insira o nome dos jogadores.";
  let index = 0;

  function digitar() {
    elemento.textContent = textoAlvo.slice(0, index);
    index++;

    if (index <= textoAlvo.length) {
      setTimeout(digitar, 50);
    } else {
      digitar();
    }
  }

  // Inicia o processo de digitação do segundo texto
  digitar();
}

// Elemento de mensagem visível (criado se não existir) — A2: validação de nomes
// com feedback na tela em vez de redirecionamento silencioso.
let msgNomes = document.getElementById('msgNomes');
if (!msgNomes) {
  msgNomes = document.createElement('p');
  msgNomes.id = 'msgNomes';
  msgNomes.setAttribute('role', 'alert');
  msgNomes.setAttribute('aria-live', 'assertive');
  msgNomes.style.color = '#ff6f61';
  msgNomes.style.textAlign = 'center';
  msgNomes.style.margin = '10px 0';
  msgNomes.style.fontWeight = 'bold';
  msgNomes.style.display = 'none';
  const blocos = document.querySelector('.jogadorBlock');
  if (blocos && blocos.parentNode) {
    blocos.parentNode.insertBefore(msgNomes, blocos.nextSibling);
  }
}

function mostrarMsgNomes(texto) {
  if (!msgNomes) return;
  msgNomes.textContent = texto;
  msgNomes.style.display = texto ? '' : 'none';
}

// A8: trava de clique duplo no botão "Pronto"
let navegando = false;

// Função para salvar o nome dos jogadores e mudar de pagina
function nomeJogadores(ev) {
  ev.preventDefault(); // Previne o comportamento padrão do botão (submeter o formulário)
  if (navegando) return;

  // Pega os nomes dos jogadores
  const jogador1 = document.getElementById('jogador01').value;
  const jogador2 = document.getElementById('jogador02').value;

  // A2: validação de nomes — não grava vazio nem redireciona silenciosamente.
  if (!jogador1 || !jogador1.trim() || !jogador2 || !jogador2.trim()) {
    mostrarMsgNomes('Digite o nome dos dois jogadores antes de continuar.');
    return;
  }
  mostrarMsgNomes('');

  localStorage.setItem('jogador1', jogador1.trim());
  localStorage.setItem('jogador2', jogador2.trim());

  navegando = true;
  if (ev.currentTarget) ev.currentTarget.disabled = true;

  // Mostra a nova página e esconde a página atual
  window.location.href = "../DUELO_JKP/JKP.html";
}

// Adiciona o event listener ao botão após garantir que o DOM está completamente carregado
document.addEventListener('DOMContentLoaded', function () {
  const botaoPronto = document.getElementById("botaop");
  if (botaoPronto) {
    botaoPronto.addEventListener("click", nomeJogadores);
  } else {
    console.error("Elemento com ID 'botaop' não encontrado.");
  }
});
