const abrirMenu = document.querySelector('#abrir-menu');
const fecharMenu = document.querySelector('#fechar-menu');
const painel = document.querySelector('#menu-lateral');
const navegacao = document.querySelector('#navegacao-carteira');
const posicaoDesktop = navegacao.parentElement;
const conteudoPainel = document.querySelector('#conteudo-menu');
const telaLarga = window.matchMedia('(min-width: 80rem)');

abrirMenu.addEventListener('click', () => {
  if (telaLarga.matches || painel.open) return;

  conteudoPainel.append(navegacao);
  painel.showModal();
  abrirMenu.setAttribute('aria-expanded', 'true');
});

fecharMenu.addEventListener('click', () => painel.close());

painel.addEventListener('click', (evento) => {
  if (evento.target === painel && evento.clientX >= painel.getBoundingClientRect().right) {
    painel.close();
  }
});

navegacao.addEventListener('click', (evento) => {
  if (painel.open && evento.target.closest('a')) {
    painel.close();
  }
});

telaLarga.addEventListener('change', (evento) => {
  if (evento.matches && painel.open) painel.close();
});

painel.addEventListener('close', () => {
  if (painel.open) return;

  posicaoDesktop.append(navegacao);
  abrirMenu.setAttribute('aria-expanded', 'false');

  const destinoDoFoco = telaLarga.matches
    ? navegacao.querySelector('[aria-current="page"]')
    : abrirMenu;

  destinoDoFoco?.focus({ preventScroll: true });
});