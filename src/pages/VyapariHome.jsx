import { useCallback, useEffect, useState } from 'react';
import { StockBarChart } from '../components/Charts';
import Icon from '../components/Icon';
import {
  Badge,
  CardHeader,
  EmptyState,
  IconChip,
  ListRow,
  LoadError,
  LoadingState,
  PageHeader,
  StatCard,
} from '../components/UI';
import { useAuth } from '../context/AuthContext';
import {
  getAverageRate,
  getDashboardStats,
  getLowStockItems,
  getQuantityByType,
  getValueByType,
} from '../services/analytics';
import { getMaterialData } from '../services/dataService';
import { LOW_STOCK_KG } from '../utils/constants';
import {
  capitalize,
  firstName,
  formatDate,
  greeting,
  kg,
  rupees,
  rupeesWhole,
} from '../utils/format';

export default function VyapariHome({ onNavigate }) {
  const { user, mode, switchToDemo } = useAuth();
  const [entries, setEntries] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMaterialData(mode);
      setEntries(data);
    } catch (err) {
      setError(err);
      setEntries(null);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = entries ? getDashboardStats(entries) : null;
  const qtyByType = entries ? getQuantityByType(entries) : [];
  const valByType = entries ? getValueByType(entries) : [];
  const avgRate = entries ? getAverageRate(entries) : 0;

  const most = entries?.length
    ? [...entries].sort((a, b) => b.quantity - a.quantity)[0]
    : null;
  const least = entries?.length
    ? [...entries].sort((a, b) => a.quantity - b.quantity)[0]
    : null;
  const topValue = valByType.length ? valByType[0] : null;
  const recent = entries
    ? [...entries].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5)
    : [];
  const low = entries ? getLowStockItems(entries, 5) : [];

  return (
    <div className="page">
      <PageHeader
        title={`${greeting()}, ${firstName(user?.name)}`}
        subtitle="Here's how your inventory looks today."
        actions={
          <>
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

      <div className="grid-kpi">
        <StatCard
          icon="rupee"
          label="Inventory value"
          tone="success"
          value={stats ? rupeesWhole(stats.totalValue) : '—'}
          caption={
            error
              ? 'Unavailable'
              : stats
                ? `Across ${stats.totalRecords} entries`
                : ' '
          }
        />
        <StatCard
          icon="scale"
          label="Total stock"
          tone="info"
          value={stats ? kg(stats.totalQuantity) : '—'}
          caption={error ? 'Unavailable' : stats ? 'On hand right now' : ' '}
        />
        <StatCard
          icon="alert"
          label="Low stock items"
          tone="warning"
          value={stats ? String(stats.lowStockCount) : '—'}
          caption={
            error
              ? 'Unavailable'
              : stats
                ? stats.lowStockCount === 0
                  ? 'Everything is well stocked'
                  : 'Need restocking soon'
                : ' '
          }
        />
        <StatCard
          icon="tag"
          label="Categories"
          tone="violet"
          value={stats ? String(stats.typesCount) : '—'}
          caption={error ? 'Unavailable' : stats ? 'Product categories' : ' '}
        />
      </div>

      <div className="grid-dash-mid">
        <div className="card">
          <CardHeader title="Stock by category" subtitle="Total quantity on hand" />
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
              message="Add your first supply entry to see stock by category."
            />
          ) : (
            <StockBarChart data={qtyByType} formatValue={kg} />
          )}
        </div>

        <div className="card">
          <CardHeader title="Insights" subtitle="Highlights from your current stock" />
          {loading ? (
            <p className="caption">Loading…</p>
          ) : error ? (
            <p className="caption">Unavailable until data loads.</p>
          ) : entries.length === 0 ? (
            <p className="caption">Insights appear once you have inventory.</p>
          ) : (
            <div className="stack-8">
              <ListRow
                leading={<IconChip icon="trendUp" tone="success" size={34} />}
                title={`Most stock: ${capitalize(most.material)}`}
                subtitle={`${kg(most.quantity)} from ${most.farmerName}`}
              />
              <ListRow
                leading={<IconChip icon="trendDown" tone="warning" size={34} />}
                title={`Least stock: ${capitalize(least.material)}`}
                subtitle={`${kg(least.quantity)} left`}
              />
              <ListRow
                leading={<IconChip icon="rupee" tone="violet" size={34} />}
                title={`Highest value: ${topValue.name}`}
                subtitle={`${rupeesWhole(topValue.value)} in stock`}
              />
              <ListRow
                leading={<IconChip icon="tag" tone="info" size={34} />}
                title="Average rate"
                subtitle={`${rupees(avgRate)} per kg across all entries`}
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <CardHeader
            title="Recent entries"
            subtitle="Latest supply recorded"
            trailing={
              <button
                type="button"
                className="btn btn-link"
                onClick={() => onNavigate('inventory')}
              >
                View inventory
                <Icon name="chevronRight" size={15} />
              </button>
            }
          />
          {loading ? (
            <p className="caption">Loading…</p>
          ) : error ? (
            <p className="caption">Unavailable until data loads.</p>
          ) : recent.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="No entries yet"
              message="Supply you record will show up here."
            />
          ) : (
            <div className="stack-8">
              {recent.map((e) => (
                <ListRow
                  key={e.key}
                  leading={<IconChip icon="leaf" tone="success" size={34} />}
                  title={capitalize(e.material)}
                  subtitle={`${e.farmerName} · ${formatDate(e.timestamp)}`}
                  trailing={<span className="row-meta">{kg(e.quantity)}</span>}
                />
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <CardHeader title="Low stock" subtitle={`Items below ${LOW_STOCK_KG} kg`} />
          {loading ? (
            <p className="caption">Loading…</p>
          ) : error ? (
            <p className="caption">Unavailable until data loads.</p>
          ) : entries.length === 0 ? (
            <p className="caption">Nothing to show.</p>
          ) : low.length === 0 ? (
            <EmptyState
              icon="checkCircle"
              title="All stocked up"
              message={`No items are below ${LOW_STOCK_KG} kg.`}
            />
          ) : (
            <div className="stack-8">
              {low.map((e) => (
                <ListRow
                  key={e.key}
                  leading={<IconChip icon="alert" tone="danger" size={34} />}
                  title={capitalize(e.material)}
                  subtitle={`${e.type} · ${e.farmerName}`}
                  trailing={<Badge tone="danger">{kg(e.quantity)} left</Badge>}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
