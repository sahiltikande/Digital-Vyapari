import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import {
  Badge,
  EmptyState,
  LoadError,
  LoadingState,
  PageHeader,
  SearchBox,
  SortableTh,
  StockBadge,
} from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getMaterialData } from '../services/dataService';
import { CATEGORIES } from '../utils/constants';
import {
  capitalize,
  downloadCsv,
  formatDate,
  kg,
  localDateStamp,
  rupees,
} from '../utils/format';

export default function MaterialsView({ onNavigate }) {
  const { mode, switchToDemo } = useAuth();
  const { toast } = useToast();

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All categories');
  const [sort, setSort] = useState({ key: 'timestamp', dir: 'desc' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMaterialData(mode);
      setEntries(data);
    } catch (err) {
      setError(err);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSort = (key) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'timestamp' ? 'desc' : 'asc' },
    );
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = entries.filter((e) => {
      const catOk = category === 'All categories' || e.type === category;
      const qOk =
        !q ||
        e.material.toLowerCase().includes(q) ||
        e.farmerName.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q);
      return catOk && qOk;
    });
    return [...filtered].sort((a, b) => {
      const mul = sort.dir === 'asc' ? 1 : -1;
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * mul;
      return String(av ?? '').localeCompare(String(bv ?? '')) * mul;
    });
  }, [entries, search, category, sort]);

  const handleExport = () => {
    if (!rows.length) {
      toast("There's nothing to export yet.", 'info');
      return;
    }
    const today = localDateStamp();
    downloadCsv(
      `inventory_${today}.csv`,
      ['Category', 'Produce', 'Farmer', 'Quantity (kg)', 'Rate (INR/kg)', 'Value (INR)', 'Added'],
      rows.map((e) => [
        e.type,
        capitalize(e.material),
        e.farmerName,
        e.quantity,
        e.rate,
        e.finalPrice,
        formatDate(e.timestamp),
      ]),
    );
    toast(`Exported ${rows.length} entries to inventory_${today}.csv.`, 'success');
  };

  return (
    <div className="page">
      <PageHeader
        title="Inventory"
        subtitle="Everything recorded from farmers, with live stock levels."
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Icon name="download" size={16} />
              Export CSV
            </button>
            <button type="button" className="btn btn-secondary" onClick={load}>
              <Icon name="refresh" size={16} />
              Refresh
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('new-entry')}
            >
              <Icon name="plus" size={16} />
              New entry
            </button>
          </>
        }
      />

      <div className="card card-flush">
        <div className="toolbar">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search produce or farmer"
          />
          <select
            className="select"
            style={{ width: 190 }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All categories">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <span className="toolbar-spacer" />
          {!loading && !error && (
            <span className="caption">
              {rows.length === entries.length
                ? `${entries.length} entries`
                : `${rows.length} of ${entries.length} entries`}
            </span>
          )}
        </div>

        {loading ? (
          <LoadingState message="Loading inventory…" />
        ) : error ? (
          <LoadError
            message={error.message}
            onRetry={load}
            onDemo={mode === 'postgres' ? switchToDemo : undefined}
          />
        ) : entries.length === 0 ? (
          <EmptyState
            icon="package"
            title="No inventory yet"
            message="Record a supply entry and it will appear here."
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon="search"
            title="No matches"
            message="Try a different search term or category."
          />
        ) : (
          <div className="table-wrap">
            <table className="dv-table">
              <thead>
                <tr>
                  <SortableTh label="Produce" sortKey="material" sort={sort} onSort={toggleSort} />
                  <SortableTh label="Category" sortKey="type" sort={sort} onSort={toggleSort} />
                  <SortableTh label="Quantity" sortKey="quantity" sort={sort} onSort={toggleSort} numeric />
                  <SortableTh label="Rate / kg" sortKey="rate" sort={sort} onSort={toggleSort} numeric />
                  <SortableTh label="Value" sortKey="finalPrice" sort={sort} onSort={toggleSort} numeric />
                  <th>Status</th>
                  <SortableTh label="Added" sortKey="timestamp" sort={sort} onSort={toggleSort} />
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e.key}>
                    <td>
                      <div className="cell-two-line">
                        <span className="row-title">{capitalize(e.material)}</span>
                        <span className="caption">{e.farmerName}</span>
                      </div>
                    </td>
                    <td>
                      <Badge tone="neutral">{e.type}</Badge>
                    </td>
                    <td className="numeric">{kg(e.quantity)}</td>
                    <td className="numeric">{rupees(e.rate)}</td>
                    <td className="numeric">{rupees(e.finalPrice)}</td>
                    <td>
                      <StockBadge quantity={e.quantity} />
                    </td>
                    <td className="caption">{formatDate(e.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
