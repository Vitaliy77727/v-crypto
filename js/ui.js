const UIManager = (() => {
  const modal = document.getElementById('currencyModal');
  const listDiv = document.getElementById('currencyListContainer');
  let selectedId = 'bitcoin';
  let allAssets = [];

  function init() {
    document.getElementById('openModalBtn').onclick = openModal;
    document.getElementById('closeModalBtn').onclick = () => modal.style.display = 'none';
    window.onclick = e => { if (e.target === modal) modal.style.display = 'none'; };
    document.getElementById('modalSearchInput').oninput = filterList;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.onclick = () => {
      document.querySelectorAll('.tab-btn, .tab-pane').forEach(el => el.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  }

  async function openModal() {
    showSpinner();
    try {
      allAssets = await API.fetchAllAssets();
      renderList(allAssets);
      modal.style.display = 'block';
    } catch { /* fallback */ }
    finally { hideSpinner(); }
  }

  function renderList(assets) {
    listDiv.innerHTML = assets.map(a => `
      <div class="currency-item" data-id="${a.id}">
        <div><strong>${a.name} (${a.symbol})</strong></div>
        <div>$${a.priceUsd.toFixed(2)} <span class="${a.changePercent24Hr>=0?'positive':'negative'}-change">${Number(a.changePercent24Hr).toFixed(2)}%</span></div>
      </div>
    `).join('');
    listDiv.querySelectorAll('.currency-item').forEach(el => el.onclick = () => selectCurrency(el.dataset.id));
  }

  function filterList() {
    const q = document.getElementById('modalSearchInput').value.toLowerCase();
    renderList(allAssets.filter(a => a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q)));
  }

  async function selectCurrency(id) {
    selectedId = id;
    modal.style.display = 'none';
    showSpinner();
    try {
      const details = await API.fetchAssetDetails(id);
      document.getElementById('selectedCoinName').textContent = `${details.name} (${details.symbol})`;
      document.getElementById('coinPrice').textContent = `$${details.priceUsd.toFixed(2)}`;
      const change = document.getElementById('coinChange24h');
      change.textContent = `${Number(details.changePercent24Hr).toFixed(2)}%`;
      change.className = details.changePercent24Hr >= 0 ? 'positive-change' : 'negative-change';
      Calculator.setPrice(details.priceUsd, details.symbol);
      // Обновляем график с текущим периодом
      const activePeriodBtn = document.querySelector('.period-btn.active');
      const period = activePeriodBtn ? activePeriodBtn.dataset.period : '7';
      ChartManager.update(id, period);
      document.getElementById('volume24h').textContent = `$${(details.volumeUsd24Hr/1e6).toFixed(2)}M`;
      document.getElementById('marketCap').textContent = `$${(details.marketCapUsd/1e9).toFixed(2)}B`;
      document.getElementById('supply').textContent = `${(details.supply/1e6).toFixed(2)}M ${details.symbol}`;
      document.querySelector('#tab-about p').textContent = `${details.name} — криптовалюта.`;
      document.getElementById('officialLink').href = `https://coincap.io/assets/${id}`;
      I18n.applyTranslations();
    } catch { /* fallback */ }
    finally { hideSpinner(); }
  }

  function showSpinner() { document.getElementById('loadingSpinner').classList.remove('hidden'); }
  function hideSpinner() { document.getElementById('loadingSpinner').classList.add('hidden'); }
  function getSelectedCoinId() { return selectedId; }

  function initTheme() {
    const btn = document.getElementById('themeToggle');
    btn.onclick = () => {
      document.body.classList.toggle('theme-dark');
      localStorage.setItem('theme', document.body.classList.contains('theme-dark') ? 'dark' : 'light');
      btn.innerHTML = document.body.classList.contains('theme-dark') ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    };
    if (localStorage.getItem('theme') === 'dark') {
      document.body.classList.add('theme-dark');
      btn.innerHTML = '<i class="fas fa-sun"></i>';
    }
  }

  return { init, openModal, getSelectedCoinId, initTheme, showSpinner, hideSpinner };
})();