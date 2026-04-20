document.addEventListener('DOMContentLoaded', async () => {
  I18n.init();
  UIManager.initTheme();
  UIManager.init();
  ChartManager.init();
  ChartManager.setPeriodButtons();
  await Calculator.init();

  // Загрузка Bitcoin
  UIManager.showSpinner();
  try {
    const btc = await API.fetchAssetDetails('bitcoin');
    document.getElementById('selectedCoinName').textContent = 'Bitcoin (BTC)';
    document.getElementById('coinPrice').textContent = `$${btc.priceUsd.toFixed(2)}`;
    const change = document.getElementById('coinChange24h');
    change.textContent = `${Number(btc.changePercent24Hr).toFixed(2)}%`;
    change.className = btc.changePercent24Hr >= 0 ? 'positive-change' : 'negative-change';
    Calculator.setPrice(btc.priceUsd, 'BTC');
    ChartManager.update('bitcoin', '7');
    document.getElementById('volume24h').textContent = `$${(btc.volumeUsd24Hr/1e6).toFixed(2)}M`;
    document.getElementById('marketCap').textContent = `$${(btc.marketCapUsd/1e9).toFixed(2)}B`;
    document.getElementById('supply').textContent = `${(btc.supply/1e6).toFixed(2)}M BTC`;
    document.querySelector('#tab-about p').textContent = 'Bitcoin — первая криптовалюта.';
    document.getElementById('officialLink').href = 'https://coincap.io/assets/bitcoin';
    I18n.applyTranslations();
  } catch (e) {
    console.error(e);
  } finally {
    UIManager.hideSpinner();
  }

  // Глобальный поиск
  document.getElementById('globalSearchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      UIManager.openModal();
      document.getElementById('modalSearchInput').value = e.target.value;
      setTimeout(() => document.getElementById('modalSearchInput').dispatchEvent(new Event('input')), 100);
    }
  });
});