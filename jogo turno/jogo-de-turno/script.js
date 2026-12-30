// A8: trava de clique duplo nos botões de navegação (evita redirecionamentos repetidos)
let navegando = false;
function irPara(destino, botao) {
  if (navegando) return;
  navegando = true;
  if (botao) botao.disabled = true;
  window.location.href = destino;
}
// função que possibilita o botão redirecionar a pessoa para a outra página
document.getElementById("butao").addEventListener("click", function() {
  irPara("DUELO_GAME/duel.html", this);
});
document.getElementById("butao1").addEventListener("click", function() {
  irPara("DUELO_AJUDA/ajuda.html", this);
});
//quando o mouse passar por cima do botao ele muda de cor
document.getElementById("butao").addEventListener("mouseenter", function() {
  this.style.background = "linear-gradient(to right, #ff0000, black)";
});
// retorna a cor original do botao
document.getElementById("butao").addEventListener("mouseleave", function() {
  this.style.background = "linear-gradient(to right, #d10000, black)";
});
//quando o mouse passar por cima do botao ele muda de cor
document.getElementById("butao1").addEventListener("mouseenter", function() {
  this.style.background = "linear-gradient(to right, #ff0000, black)";
});
// retorna a cor original do botao
document.getElementById("butao1").addEventListener("mouseleave", function() {
  this.style.background = "linear-gradient(to right, #d10000, black)";
});