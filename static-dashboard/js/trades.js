
(() => {
    const table = document.getElementById('trades-table');
    if (!table) return;
  
    const tbody = document.getElementById('trades-tbody');
    let rows = [];
  
    function escapeHtml(str) {
      if (str == null) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
  
    function renderRows() {
      if (!tbody) return;
      tbody.innerHTML = rows
        .map(
          r => `<tr>
          <td>${escapeHtml(r.tradeRef)}</td>
          <td>${escapeHtml(r.symbol)}</td>
          <td>${escapeHtml(r.quantity ?? r.qty)}</td>
          <td>${escapeHtml(r.price)}</td>
          <td>${escapeHtml(r.status)}</td>
        </tr>`
        )
        .join('');
    }
  
 
    table.querySelectorAll('thead th').forEach(th => {
      th.addEventListener('click', e => {
        
        if (e.target.classList.contains('resize-handle')) return;
  
        const col = th.dataset.col;
        const type = th.dataset.type || 'string';
        const currentSort = th.getAttribute('aria-sort');
        const dir = currentSort === 'ascending' ? 'descending' : 'ascending';
  
        
        table.querySelectorAll('thead th').forEach(o => o.removeAttribute('aria-sort'));
        th.setAttribute('aria-sort', dir);
  
        const mult = dir === 'ascending' ? 1 : -1;
        rows.sort((a, b) => {
          const av = a[col] ?? a[col === 'quantity' ? 'qty' : col];
          const bv = b[col] ?? b[col === 'quantity' ? 'qty' : col];
  
          if (type === 'number') {
            return (Number(av) - Number(bv)) * mult;
          }
          return String(av ?? '').localeCompare(String(bv ?? '')) * mult;
        });
  
        renderRows();
      });
    });
  
 
    table.querySelectorAll('.resize-handle').forEach(handle => {
      handle.addEventListener('mousedown', e => {
        e.preventDefault();
        const th = handle.closest('th');
        if (!th) return;
  
        const startX = e.clientX;
        const startWidth = th.offsetWidth;
  
        function onMove(ev) {
          th.style.width = startWidth + ev.clientX - startX + 'px';
        }
  
        function onUp() {
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
        }
  
       
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });
    });
  
    
    fetch('/api/v1/trades?size=200')
      .then(r => {
        if (!r.ok) throw new Error(`HTTP error! status: ${r.status}`);
        return r.json();
      })
      .then(data => {
        rows = data.content || data;
        renderRows();
      })
      .catch(err => {
        console.warn('API unavailable, initializing demo data:', err);
        
        rows = [
          { tradeRef: 'EQU-20260603-0001', symbol: 'SAP.DE', quantity: 1000, price: 125.5, status: 'MATCHED' },
          { tradeRef: 'FX-20260603-0001', symbol: 'EUR/USD', quantity: 1000000, price: 1.0852, status: 'PENDING' },
          { tradeRef: 'EQU-20260603-0002', symbol: 'AAPL', quantity: 500, price: 178.2, status: 'UNMATCHED' }
        ];
        renderRows();
      });
  })();