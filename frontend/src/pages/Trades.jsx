// TICKET-ADV114 — Compound DataTable.
// TICKET-ADV117 — useDebouncedSearch.
// TICKET-ADV121 — useCallback on event handlers passed to memoised children
import React, { useState, useEffect, useCallback } from 'react';
import { withAuth } from '@components/withAuth.jsx';
import DataTable from '@components/DataTable.jsx';
import TradeRow from '@components/TradeRow.jsx';
import { useDebouncedSearch } from '@hooks/useDebouncedSearch.js';
import { api } from '@services/apiService.js';

function Trades() {
  const [search, setSearch] = useState('');
  const debounced = useDebouncedSearch(search, 300);
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ items: [], totalPages: 0 });
  const [selectedId, setSelectedId] = useState(null);

  // Fetch data when `page` or `debounced` changes
  useEffect(() => {
    let isMounted = true;

    api
      .listTrades({ page, status: debounced })
      .then((res) => {
        if (isMounted) {
          setData(res || { items: [], totalPages: 0 });
        }
      })
      .catch(() => {
        if (isMounted) {
          setData({ items: [], totalPages: 0 });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [page, debounced]);

  // TICKET-ADV121: Reference-stable handler across renders.
  // Passed as onClick prop to memoised <TradeRow /> so memo equality holds.
  const handleSelect = useCallback((id) => {
    setSelectedId(id);
  }, []);

  return (
    <section>
      <h2>Trades</h2>
      <input
        aria-label="Filter by status"
        placeholder="status filter (PENDING/MATCHED/…)"
        value={search}
        onChange={(e) => setSearch(e.target.value.toUpperCase())}
      />
      <DataTable>
        <DataTable.Header
          columns={[
            { key: 'tradeRef', label: 'Ref' },
            { key: 'symbol', label: 'Symbol' },
            { key: 'qty', label: 'Qty' },
            { key: 'price', label: 'Price' },
            { key: 'status', label: 'Status' },
          ]}
        />
        <DataTable.Body
          rows={data.items}
          render={(trade) => (
            <TradeRow
              key={trade.id}
              trade={trade}
              isSelected={trade.id === selectedId}
              onClick={handleSelect}
            />
          )}
        />
        <DataTable.Pagination
          page={page}
          totalPages={Math.max(1, data.totalPages)}
          onChange={setPage}
        />
      </DataTable>
    </section>
  );
}

export default withAuth(Trades);