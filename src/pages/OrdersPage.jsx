import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import {
  EmptyState,
  LoadError,
  LoadingState,
  PageHeader,
  SearchBox,
  SortableTh,
  StatusBadge,
} from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getOrders, updateOrderStatus } from '../services/dataService';
import { ORDER_STATUSES } from '../utils/constants';
import {
  capitalize,
  downloadCsv,
  formatDateTime,
  kg,
  localDateStamp,
  rupees,
} from '../utils/format';

export default function OrdersPage() {
  const { mode, isVyapari, switchToDemo } = useAuth();
  const { toast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ key: 'timestamp', dir: 'desc' });
  const [updatingKey, setUpdatingKey] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getOrders(mode);
      setOrders(data);
    } catch (err) {
      setError(err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const map = {};
    for (const s of ORDER_STATUSES) {
      map[s] =
        s === 'All'
          ? orders.length
          : orders.filter((o) => String(o.status || 'pending').toLowerCase() === s.toLowerCase())
              .length;
    }
    return map;
  }, [orders]);

  const toggleSort = (key) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'timestamp' ? 'desc' : 'asc' },
    );
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = orders.filter((o) => {
      const stOk =
        statusFilter === 'All' ||
        String(o.status || 'pending').toLowerCase() === statusFilter.toLowerCase();
      const qOk =
        !q ||
        (o.name || '').toLowerCase().includes(q) ||
        (o.material || '').toLowerCase().includes(q) ||
        (o.address || '').toLowerCase().includes(q);
      return stOk && qOk;
    });
    return [...filtered].sort((a, b) => {
      const mul = sort.dir === 'asc' ? 1 : -1;
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * mul;
      return String(av ?? '').localeCompare(String(bv ?? '')) * mul;
    });
  }, [orders, statusFilter, search, sort]);

  const handleStatusChange = async (order, nextStatus) => {
    setUpdatingKey(order.key);
    try {
      await updateOrderStatus(mode, order.key, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.key === order.key ? { ...o, status: nextStatus } : o)),
      );
      toast(`Order marked as ${capitalize(nextStatus)}.`, 'success');
    } catch (err) {
      toast(err.message || 'Could not update order status.', 'danger');
    } finally {
      setUpdatingKey(null);
    }
  };

  const handleExport = () => {
    if (!rows.length) {
      toast("There's nothing to export yet.", 'info');
      return;
    }
    const today = localDateStamp();
    downloadCsv(
      `orders_${today}.csv`,
      [
        'Customer',
        'Address',
        'Category',
        'Produce',
        'Quantity (kg)',
        'Rate (INR/kg)',
        'Total (INR)',
        'Placed',
        'Status',
      ],
      rows.map((o) => [
        o.name,
        o.address,
        o.type,
        capitalize(o.material),
        o.quantity,
        o.rate,
        o.total,
        formatDateTime(o.timestamp),
        o.status,
      ]),
    );
    toast(`Exported ${rows.length} orders to orders_${today}.csv.`, 'success');
  };

  return (
    <div className="page">
      <PageHeader
        title="Orders"
        subtitle={
          isVyapari
            ? 'Orders placed by shopkeepers on the marketplace.'
            : 'Orders placed on the marketplace.'
        }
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
          </>
        }
      />

      <div className="card card-flush">
        <div className="toolbar">
          <div className="chips">
            {ORDER_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                className={`chip ${statusFilter === s ? 'selected' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s}
                {!loading && !error ? `  ${counts[s] ?? 0}` : ''}
              </button>
            ))}
          </div>
          <span className="toolbar-spacer" />
          {!loading && !error && (
            <span className="caption">
              {rows.length} {rows.length === 1 ? 'order' : 'orders'}
            </span>
          )}
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search customer or produce"
          />
        </div>

        {loading ? (
          <LoadingState message="Loading orders…" />
        ) : error ? (
          <LoadError
            message={error.message}
            onRetry={load}
            onDemo={mode === 'postgres' ? switchToDemo : undefined}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon="clipboard"
            title="No orders yet"
            message={
              isVyapari
                ? 'Orders from shopkeepers will appear here.'
                : 'Orders you place in the marketplace will appear here.'
            }
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon="search"
            title="No matching orders"
            message="Try another status or search term."
          />
        ) : (
          <div className="table-wrap">
            <table className="dv-table">
              <thead>
                <tr>
                  <SortableTh label="Customer" sortKey="name" sort={sort} onSort={toggleSort} />
                  <SortableTh label="Produce" sortKey="material" sort={sort} onSort={toggleSort} />
                  <SortableTh label="Quantity" sortKey="quantity" sort={sort} onSort={toggleSort} numeric />
                  <SortableTh label="Rate / kg" sortKey="rate" sort={sort} onSort={toggleSort} numeric />
                  <SortableTh label="Total" sortKey="total" sort={sort} onSort={toggleSort} numeric />
                  <SortableTh label="Placed" sortKey="timestamp" sort={sort} onSort={toggleSort} />
                  <SortableTh label="Status" sortKey="status" sort={sort} onSort={toggleSort} />
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.key}>
                    <td>
                      <div className="cell-two-line">
                        <span className="row-title">{o.name || '—'}</span>
                        <span className="caption">{o.address || ''}</span>
                      </div>
                    </td>
                    <td>
                      <div className="cell-two-line">
                        <span className="row-title">{capitalize(o.material)}</span>
                        <span className="caption">{o.type || ''}</span>
                      </div>
                    </td>
                    <td className="numeric">{kg(o.quantity)}</td>
                    <td className="numeric">{rupees(o.rate)}</td>
                    <td className="numeric">{rupees(o.total)}</td>
                    <td className="caption" style={{ whiteSpace: 'nowrap' }}>
                      {formatDateTime(o.timestamp)}
                    </td>
                    <td>
                      {isVyapari ? (
                        <select
                          className="select select-compact"
                          value={String(o.status || 'pending').toLowerCase()}
                          disabled={updatingKey === o.key}
                          onChange={(e) => handleStatusChange(o, e.target.value)}
                          aria-label={`Order status for ${o.name}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      ) : (
                        <StatusBadge status={o.status} />
                      )}
                    </td>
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
