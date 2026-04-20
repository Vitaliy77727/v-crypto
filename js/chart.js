// chart.js — надёжная версия с простыми метками
const ChartManager = (() => {
  let chart;
  const ctx = document.getElementById('priceChart').getContext('2d');
  let currentCoinId = 'bitcoin';
  let currentPeriod = '7';

  function init() {
    if (chart) chart.destroy();
    chart = new Chart(ctx, {
      type: 'line',
      data: { 
        labels: [], 
        datasets: [{ 
          label: 'Цена USD', 
          data: [], 
          borderColor: '#3b82f6', 
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.2, 
          pointRadius: 0, 
          pointHoverRadius: 5,
          fill: true 
        }] 
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          tooltip: {
            callbacks: {
              label: (context) => {
                const value = context.raw;
                return `Цена: $${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
              },
              title: (tooltipItems) => {
                if (!tooltipItems.length) return '';
                const idx = tooltipItems[0].dataIndex;
                const rawTime = chart.data.labels[idx];
                return new Date(rawTime).toLocaleDateString(undefined, { 
                  year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                });
              }
            }
          }
        },
        scales: {
          x: { 
            ticks: { maxRotation: 45, autoSkip: true } 
          }
        }
      }
    });
  }

  async function update(coinId, period) {
    currentCoinId = coinId;
    currentPeriod = period;
    
    try {
      const history = await API.fetchAssetHistory(coinId, period);
      
      // Сортируем по времени
      history.sort((a, b) => a.time - b.time);
      
      const labels = history.map(item => {
        const d = new Date(item.time);
        const numDays = period === 'max' ? 2000 : parseInt(period);
        if (numDays <= 1) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (numDays <= 7) return d.toLocaleDateString([], { weekday: 'short', day: 'numeric' });
        if (numDays <= 90) return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
        if (numDays <= 730) return d.toLocaleDateString([], { month: 'short', year: '2-digit' });
        return d.getFullYear().toString();
      });
      
      const prices = history.map(item => item.price);
      
      chart.data.labels = labels;
      chart.data.datasets[0].data = prices;
      chart.update();
      
      document.getElementById('chartError').classList.add('hidden');
    } catch (e) {
      console.error('Ошибка графика:', e);
      document.getElementById('chartError').classList.remove('hidden');
    }
  }

  function setPeriodButtons() {
    document.querySelectorAll('.period-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const period = btn.dataset.period;
        if (currentCoinId) update(currentCoinId, period);
      });
    });
  }

  return { init, update, setPeriodButtons };
})();