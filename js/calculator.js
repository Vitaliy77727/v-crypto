const Calculator = (() => {
  let price = 0, symbol = 'BTC';
  let rates = { USD: 1, EUR: 0.92, RUB: 92.5, GBP: 0.79 };
  let currentFiat = 'USD';

  const cryptoInp = document.getElementById('cryptoInput');
  const fiatInp = document.getElementById('fiatInput');
  const fiatSel = document.getElementById('fiatSelect');
  const symbSpan = document.getElementById('cryptoSymbol');
  const rateSpan = document.getElementById('rateText');

  async function init() {
    try { rates = { USD: 1, ...(await API.fetchFiatRates()) }; } catch {}
    fiatSel.addEventListener('change', () => { currentFiat = fiatSel.value; updateDisplay(); });
    cryptoInp.addEventListener('input', () => { fiatInp.value = (cryptoInp.value * price * rates[currentFiat]).toFixed(2); });
    fiatInp.addEventListener('input', () => { cryptoInp.value = (fiatInp.value / (price * rates[currentFiat])).toFixed(8); });
  }

  function setPrice(p, sym) {
    price = p; symbol = sym;
    symbSpan.textContent = sym;
    updateDisplay();
  }

  function updateDisplay() {
    const rate = price * rates[currentFiat];
    rateSpan.textContent = `1 ${symbol} = ${rate.toFixed(2)} ${currentFiat}`;
    fiatInp.value = (cryptoInp.value * rate).toFixed(2);
  }

  return { init, setPrice };
})();