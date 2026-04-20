// api.js — реалистичная история с разной детализацией
const API = (() => {
  const BASE = 'https://api.coincap.io/v2';

  const COINS = [
    { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC' },
    { id: 'ethereum', name: 'Ethereum', symbol: 'ETH' },
    { id: 'tether', name: 'Tether', symbol: 'USDT' },
    { id: 'binance-coin', name: 'BNB', symbol: 'BNB' },
    { id: 'solana', name: 'Solana', symbol: 'SOL' },
    { id: 'xrp', name: 'XRP', symbol: 'XRP' },
    { id: 'usd-coin', name: 'USD Coin', symbol: 'USDC' },
    { id: 'cardano', name: 'Cardano', symbol: 'ADA' },
    { id: 'avalanche', name: 'Avalanche', symbol: 'AVAX' },
    { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE' },
    { id: 'tron', name: 'TRON', symbol: 'TRX' },
    { id: 'polkadot', name: 'Polkadot', symbol: 'DOT' },
    { id: 'chainlink', name: 'Chainlink', symbol: 'LINK' },
    { id: 'polygon', name: 'Polygon', symbol: 'MATIC' },
    { id: 'shiba-inu', name: 'Shiba Inu', symbol: 'SHIB' },
    { id: 'litecoin', name: 'Litecoin', symbol: 'LTC' },
    { id: 'sui', name: 'Sui', symbol: 'SUI' },
    { id: 'near-protocol', name: 'Near Protocol', symbol: 'NEAR' },
    { id: 'toncoin', name: 'Toncoin', symbol: 'TON' },
    { id: 'dai', name: 'Dai', symbol: 'DAI' },
    { id: 'bitcoin-cash', name: 'Bitcoin Cash', symbol: 'BCH' },
    { id: 'uniswap', name: 'Uniswap', symbol: 'UNI' },
    { id: 'aptos', name: 'Aptos', symbol: 'APT' },
    { id: 'stellar', name: 'Stellar', symbol: 'XLM' },
    { id: 'kaspa', name: 'Kaspa', symbol: 'KAS' },
    { id: 'monero', name: 'Monero', symbol: 'XMR' },
    { id: 'cosmos', name: 'Cosmos', symbol: 'ATOM' },
    { id: 'ethereum-classic', name: 'Ethereum Classic', symbol: 'ETC' },
    { id: 'internet-computer', name: 'Internet Computer', symbol: 'ICP' },
    { id: 'optimism', name: 'Optimism', symbol: 'OP' }
  ];

  const MOCK_PRICES = {
    bitcoin: 83000, ethereum: 3200, tether: 1, 'binance-coin': 580, solana: 140,
    xrp: 0.55, 'usd-coin': 1, cardano: 0.45, avalanche: 35, dogecoin: 0.12,
    tron: 0.09, polkadot: 6.5, chainlink: 15, polygon: 0.8, 'shiba-inu': 0.00002,
    litecoin: 85, sui: 1.2, 'near-protocol': 5.5, toncoin: 3.8, dai: 1,
    'bitcoin-cash': 420, uniswap: 9, aptos: 9.5, stellar: 0.11, kaspa: 0.14,
    monero: 170, cosmos: 8, 'ethereum-classic': 25, 'internet-computer': 12, optimism: 2.8
  };

  async function fetchAllAssets() {
    try {
      const res = await fetch(`${BASE}/assets?limit=100`);
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      return data.data
        .filter(asset => COINS.some(c => c.id === asset.id))
        .map(asset => {
          const coin = COINS.find(c => c.id === asset.id);
          return {
            ...asset,
            name: coin.name,
            symbol: coin.symbol,
            priceUsd: parseFloat(asset.priceUsd),
            changePercent24Hr: parseFloat(asset.changePercent24Hr)
          };
        });
    } catch (e) {
      console.warn('API недоступен, используем мок-данные');
      return COINS.map(coin => ({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        priceUsd: MOCK_PRICES[coin.id] || 100,
        changePercent24Hr: (Math.random() * 10 - 5).toFixed(2)
      }));
    }
  }

  async function fetchAssetDetails(coinId) {
    try {
      const res = await fetch(`${BASE}/assets/${coinId}`);
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      const asset = data.data;
      const coin = COINS.find(c => c.id === coinId);
      return {
        ...asset,
        name: coin.name,
        symbol: coin.symbol,
        priceUsd: parseFloat(asset.priceUsd),
        marketCapUsd: parseFloat(asset.marketCapUsd),
        volumeUsd24Hr: parseFloat(asset.volumeUsd24Hr),
        supply: parseFloat(asset.supply),
        changePercent24Hr: parseFloat(asset.changePercent24Hr)
      };
    } catch (e) {
      console.warn(`Детали ${coinId} недоступны, мок`);
      const coin = COINS.find(c => c.id === coinId);
      const price = MOCK_PRICES[coinId] || 50000;
      return {
        id: coinId,
        name: coin.name,
        symbol: coin.symbol,
        priceUsd: price,
        marketCapUsd: price * 19e6,
        volumeUsd24Hr: price * 1e5,
        supply: 19e6,
        changePercent24Hr: (Math.random() * 6 - 3).toFixed(2)
      };
    }
  }

  async function fetchAssetHistory(coinId, period) {
    try {
      const end = Date.now();
      let start, interval;
      const numDays = period === 'max' ? 2000 : parseInt(period);
      
      if (numDays <= 1) interval = 'm30'; // 30 минут для 1 дня
      else if (numDays <= 90) interval = 'h2';
      else interval = 'd1';
      
      start = end - numDays * 24 * 60 * 60 * 1000;
      
      const url = `${BASE}/assets/${coinId}/history?interval=${interval}&start=${start}&end=${end}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Ошибка истории');
      const data = await res.json();
      const history = data.data.map(d => ({
        time: d.time,
        price: parseFloat(d.priceUsd)
      }));
      history.sort((a, b) => a.time - b.time);
      return history;
    } catch (e) {
      console.warn('История недоступна, генерируем мок');
      return generateMockHistory(coinId, period);
    }
  }

  function generateMockHistory(coinId, period) {
    const basePrice = MOCK_PRICES[coinId] || 50000;
    const history = [];
    const now = Date.now();
    const msPerDay = 24 * 60 * 60 * 1000;
    let numDays = period === 'max' ? 2000 : parseInt(period);
    
    // Определяем шаг: для 1 дня – 48 точек (каждые 30 мин), иначе 1 точка в день
    let stepMs;
    if (numDays <= 1) stepMs = 30 * 60 * 1000; // 30 минут
    else stepMs = msPerDay;
    
    const totalSteps = Math.floor((numDays * msPerDay) / stepMs);
    
    let currentPrice = basePrice;
    for (let i = totalSteps; i >= 0; i--) {
      const time = now - i * stepMs;
      // случайное изменение до 1% за шаг
      const change = (Math.random() * 0.02) - 0.01;
      currentPrice = currentPrice * (1 + change);
      // ограничиваем экстремумы
      if (currentPrice > basePrice * 3) currentPrice = basePrice * 2.5;
      if (currentPrice < basePrice * 0.2) currentPrice = basePrice * 0.5;
      
      history.push({ time, price: currentPrice });
    }
    history.sort((a, b) => a.time - b.time);
    return history;
  }

  async function fetchFiatRates() {
    try {
      const res = await fetch('https://api.frankfurter.app/latest?from=USD&to=EUR,RUB,GBP');
      if (!res.ok) throw new Error('Fiat error');
      const data = await res.json();
      return data.rates;
    } catch {
      return { EUR: 0.92, RUB: 92.5, GBP: 0.79 };
    }
  }

  return {
    COINS,
    fetchAllAssets,
    fetchAssetDetails,
    fetchAssetHistory,
    fetchFiatRates
  };
})();