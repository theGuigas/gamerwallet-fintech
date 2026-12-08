const campoValor = document.querySelector('#valor-deposito');
const avisoValor = document.querySelector('#aviso-valor');
const botaoConfirmar = document.querySelector('#confirmar-deposito');
const valoresResumo = document.querySelectorAll('[data-resumo-valor]');
const metodoResumo = document.querySelector('#resumo-metodo');
const mensagem = document.querySelector('#mensagem-deposito');
const opcoesParcelamento = document.querySelector('#opcoes-parcelamento');
const campoParcelas = document.querySelector('#parcelas');
const linhaParcelamento = document.querySelector('#linha-parcelamento');
const resumoParcelas = document.querySelector('#resumo-parcelas');

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const nomes = { pix: 'Pix', cartao: 'Cartão de crédito', transferencia: 'Transferência' };
const avisoDePrecisao = 'Use até duas casas decimais, como 100,00.';

function lerValor() {
  const digitado = campoValor.value.trim();
  if (digitado === '') return { centavos: null, aviso: '' };

  const completo = /[,.]$/.test(digitado) ? `${digitado}0` : digitado;
  const formatoBR = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(completo);
  const normalizado = formatoBR ? completo.replaceAll('.', '').replace(',', '.') : completo;

  if (!/^\d+(?:\.\d{1,2})?$/.test(normalizado)) {
    const aviso = /[,.]\d{3,}$/.test(digitado)
      ? avisoDePrecisao
      : 'Informe um valor em reais, como 100,00.';
    return { centavos: null, aviso };
  }

  const [reais, fracao = ''] = normalizado.split('.');
  const centavos = Number(reais + fracao.padEnd(2, '0'));
  if (!Number.isSafeInteger(centavos)) {
    return { centavos: null, aviso: 'Este valor supera o limite da simulação.' };
  }
  if (centavos === 0) {
    return { centavos: null, aviso: 'Digite um valor maior que zero.' };
  }

  return { centavos, aviso: '' };
}

function formatarReais(centavos) {
  const resto = centavos % 100;
  const reais = (centavos - resto) / 100;
  const fracao = String(resto).padStart(2, '0');

  return moeda.formatToParts(reais)
    .map(parte => parte.type === 'fraction' ? fracao : parte.value)
    .join('');
}

function descreverParcelamento(centavos, quantidade) {
  const parcela = Math.floor(centavos / quantidade);
  const sobra = centavos % quantidade;

  if (sobra === 0) return `${quantidade}x de ${formatarReais(parcela)}`;

  return `${sobra}x de ${formatarReais(parcela + 1)} + ${quantidade - sobra}x de ${formatarReais(parcela)}`;
}

function atualizarParcelamento(centavos, usaCartao) {
  opcoesParcelamento.hidden = !usaCartao;
  linhaParcelamento.hidden = !usaCartao;
  campoParcelas.disabled = !usaCartao || centavos === null;

  if (!usaCartao || (centavos !== null && Number(campoParcelas.value) > centavos)) {
    campoParcelas.value = '1';
  }

  for (const opcao of campoParcelas.options) {
    opcao.disabled = centavos !== null && Number(opcao.value) > centavos;
  }

  resumoParcelas.textContent = usaCartao && centavos !== null
    ? descreverParcelamento(centavos, Number(campoParcelas.value))
    : '—';
}

function atualizarResumo() {
  const { centavos, aviso } = lerValor();
  campoValor.setAttribute('aria-invalid', String(aviso !== ''));
  botaoConfirmar.disabled = centavos === null;
  avisoValor.textContent = aviso;
  const valorFormatado = centavos === null ? '—' : formatarReais(centavos);

  for (const item of valoresResumo) {
    item.textContent = valorFormatado;
  }

  const selecionado = document.querySelector('input[name="pagamento"]:checked');
  metodoResumo.textContent = nomes[selecionado?.value] ?? '—';
  atualizarParcelamento(centavos, selecionado?.value === 'cartao');
  mensagem.textContent = '';
}

campoValor.addEventListener('beforeinput', evento => {
  if (!evento.cancelable || evento.isComposing || evento.inputType !== 'insertText' || evento.data === null) return;

  const inicio = campoValor.selectionStart;
  const fim = campoValor.selectionEnd;
  const textoProposto = campoValor.value.slice(0, inicio) + evento.data + campoValor.value.slice(fim);

  if (/^[\d.]+,\d{3,}$/.test(textoProposto.trim())) {
    evento.preventDefault();
    avisoValor.textContent = avisoDePrecisao;
  }
});

campoValor.addEventListener('input', atualizarResumo);
campoParcelas.addEventListener('change', atualizarResumo);

for (const opcao of document.querySelectorAll('input[name="pagamento"]')) {
  opcao.addEventListener('change', atualizarResumo);
}

for (const atalho of document.querySelectorAll('[data-valor-atalho]')) {
  atalho.addEventListener('click', () => {
    campoValor.value = atalho.dataset.valorAtalho;
    atualizarResumo();
  });
}

botaoConfirmar.addEventListener('click', () => {
  const { centavos } = lerValor();

  if (centavos === null) {
    atualizarResumo();
    campoValor.focus();
    return;
  }

  avisoValor.textContent = '';
  const parcelas = linhaParcelamento.hidden ? '' : ` em ${resumoParcelas.textContent}`;
  mensagem.textContent = `Depósito simulado de ${formatarReais(centavos)} via ${metodoResumo.textContent}${parcelas}.`;
});

atualizarResumo();