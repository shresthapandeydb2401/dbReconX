(() => {
  const FEED_EL = document.getElementById('trade-feed');
  if (!FEED_EL) return;

  const STREAM_URL = '/api/v1/trades/stream';
  let sse = null;
  let connectionStatus = 'connecting';

  const qtyFormatter = new Intl.NumberFormat('en-US');
  const priceFormatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4
  });

  function escapeHtml(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatQty(qty) {
    return qtyFormatter.format(qty ?? 0);
  }

  function formatPrice(price) {
    return priceFormatter.format(price ?? 0);
  }

  function updateConnectionBadge(text, variant) {
    let badge = document.getElementById('sse-status');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'sse-status';
      FEED_EL.parentElement?.insertBefore(badge, FEED_EL);
    }
    connectionStatus = variant;
    badge.textContent = text;
    badge.className = `badge badge--${variant}`;
  }

  function prependTradeRow(trade) {
    let statusModifier = '';
    if (trade.status === 'MATCHED') {
      statusModifier = 'trade-card--matched';
    } else if (trade.status === 'UNMATCHED') {
      statusModifier = 'trade-card--break';
    }

    const row = document.createElement('article');
    row.className = 'trade-card ' + statusModifier + ' trade-card--new';

    const safeRef = escapeHtml(trade.tradeRef);
    const safeStatus = escapeHtml(trade.status);
    const safeSymbol = escapeHtml(trade.symbol);
    const safeCurrency = escapeHtml(trade.currency || 'USD');
    const formattedQty = formatQty(trade.qty);
    const formattedPrice = formatPrice(trade.price);

    row.innerHTML = `<header class="trade-card__header"><span class="trade-card__ref">${safeRef}</span><span class="trade-card__status">${safeStatus}</span></header><div class="trade-card__body"><span class="trade-card__symbol">${safeSymbol}</span><span class="trade-card__qty">${formattedQty}</span><span class="trade-card__price">${formattedPrice} ${safeCurrency}</span></div>`;

    FEED_EL.prepend(row);

    setTimeout(() => row.classList.remove('trade-card--new'), 500);

    while (FEED_EL.children.length > 50) {
      FEED_EL.lastElementChild.remove();
    }
  }

  function connect() {
    updateConnectionBadge('Connecting…', 'connecting');
    sse = new EventSource(STREAM_URL);

    sse.onopen = () => {
      updateConnectionBadge('Live', 'live');
    };

    sse.onmessage = (event) => {
      try {
        const trade = JSON.parse(event.data);
        prependTradeRow(trade);
      } catch (err) {}
    };

    sse.onerror = () => {
      updateConnectionBadge('Reconnecting…', 'error');
    };
  }

  window.addEventListener('beforeunload', () => {
    if (sse) {
      sse.close();
      sse = null;
    }
  });

  connect();
})();