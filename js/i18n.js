const I18n = (() => {
  const translations = {
    ru: {
      modalTitle: 'Выберите криптовалюту',
      searchPlaceholder: 'Поиск валюты...',
      selectCoin: 'Выбрать монету',
      calculator: 'Калькулятор',
      cryptoAmount: 'Криптовалюта',
      fiatAmount: 'Фиат',
      tabAbout: 'О монете',
      tabAnalytics: 'Аналитика',
      aboutDescription: 'Загрузка информации...',
      officialSite: 'Официальный сайт',
      volume24h: 'Объём (24ч):',
      marketCap: 'Капитализация:',
      supply: 'Предложение:',
      chartError: 'Данные временно недоступны'
    },
    en: {
      modalTitle: 'Select Cryptocurrency',
      searchPlaceholder: 'Search currency...',
      selectCoin: 'Select Coin',
      calculator: 'Calculator',
      cryptoAmount: 'Crypto',
      fiatAmount: 'Fiat',
      tabAbout: 'About',
      tabAnalytics: 'Analytics',
      aboutDescription: 'Loading information...',
      officialSite: 'Official website',
      volume24h: 'Volume (24h):',
      marketCap: 'Market Cap:',
      supply: 'Supply:',
      chartError: 'Data temporarily unavailable'
    },
    zh: {
      modalTitle: '选择加密货币',
      searchPlaceholder: '搜索货币...',
      selectCoin: '选择货币',
      calculator: '计算器',
      cryptoAmount: '加密货币',
      fiatAmount: '法定货币',
      tabAbout: '关于',
      tabAnalytics: '分析',
      aboutDescription: '正在加载信息...',
      officialSite: '官方网站',
      volume24h: '24小时交易量:',
      marketCap: '市值:',
      supply: '供应量:',
      chartError: '数据暂时不可用'
    }
  };

  let currentLang = 'ru';

  function init() {
    const saved = localStorage.getItem('v-crypto-lang') || 'ru';
    setLanguage(saved);
    bindLanguageButtons();
  }

  function setLanguage(lang) {
    if (!translations[lang]) lang = 'ru';
    currentLang = lang;
    localStorage.setItem('v-crypto-lang', lang);
    applyTranslations();
    updateActiveButton();
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[currentLang][key]) el.textContent = translations[currentLang][key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (translations[currentLang][key]) el.placeholder = translations[currentLang][key];
    });
  }

  function updateActiveButton() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });
  }

  function bindLanguageButtons() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
    });
  }

  return { init, setLanguage, applyTranslations };
})();