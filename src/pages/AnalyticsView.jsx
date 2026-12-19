import { useCallback, useEffect, useState } from 'react';
import { StockBarChart, ValuePieChart } from '../components/Charts';
import Icon from '../components/Icon';
import {
  Badge,
  CardHeader,
  EmptyState,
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
  getMostValuable,
  getQuantityByType,
  getSlowMovers,
  getTopProduce,
  getTopSellers,
  getValueByType,
  isLowStock,
} from '../services/analytics';
import { getMaterialData } from '../services/dataService';
import { capitalize, kg, rupees, rupeesWhole } from '../utils/format';

export default function AnalyticsView() {
  const { mode, switchToDemo } = useAuth();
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

  return (
    <div className="page">
      <PageHeader
        title="Analytics"
        subtitle="Where your stock and money sit, by category and produce."
        actions={
          <button type="button" className="btn btn-secondary" onClick={load}>
            <Icon name="refresh" size={16} />
            Refresh
          </button>
        }
      />

      {loading ? (
        <LoadingState message="Crunching the numbers…" />
      ) : error ? (
        <div className="card">
          <LoadError
            message={error.message}
            onRetry={load}
            onDemo={mode === 'postgres' ? switchToDemo : undefined}
          />
        </div>
      ) : entries.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="chart"
            title="No data to analyse yet"
            message="Analytics appear once supply entries are recorded."
          />
        </div>
      ) : (
        <AnalyticsContent entries={entries} />
      )}
    </div>
  );
}

function AnalyticsContent({ entries }) {
  const stats = getDashboardStats(entries);
  const avgRate = getAverageRate(entries);
  const valByType = getValueByType(entries);
  const qtyByType = getQuantityByType(entries);
  const topProduce = getTopProduce(entries, 8);
  const highest = getTopSellers(entries, 5);
  const lowest = getSlowMovers(entries, 5);
  const valuable = getMostValuable(entries, 5);

  return (
    <div className="stack-16">
      <div className="grid-kpi">
        <StatCard
          icon="rupee"
          label="Inventory value"
          tone="success"
          value={rupeesWhole(stats.totalValue)}
          caption="Total worth of stock"
        />
        <StatCard
          icon="scale"
          label="Total stock"
          tone="info"
          value={kg(stats.totalQuantity)}
          caption="Across all produce"
        />
        <StatCard
          icon="tag"
          label="Average rate"
          tone="violet"
          value={rupees(avgRate)}
          caption="Per kg, all entries"
        />
        <StatCard
          icon="package"
          label="Entries"
          tone="warning"
          value={String(stats.totalRecords)}
          caption={`${stats.typesCount} categories`}
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <CardHeader title="Value by category" subtitle="Share of total inventory value" />
          <ValuePieChart data={valByType} formatValue={rupeesWhole} />
        </div>

        <div className="card">
          <CardHeader title="Stock by category" subtitle="Quantity on hand" />
          <StockBarChart data={qtyByType} formatValue={kg} />
        </div>
      </div>

      <div className="card">
        <CardHeader
          title="Top produce"
          subtitle="Highest quantity on hand, all farmers combined"
        />
        <StockBarChart data={topProduce} formatValue={kg} />
      </div>

      <div className="grid-3">
        <div className="card">
          <CardHeader title="Highest stock" subtitle="Entries with the most quantity" />
          <div className="stack-8">
            {highest.map((e, idx) => (
              <ListRow
                key={e.key}
                leading={<span className="rank">{idx + 1}</span>}
                title={capitalize(e.material)}
                subtitle={e.farmerName}
                trailing={<Badge tone="success">{kg(e.quantity)}</Badge>}
              />
            ))}
          </div>
        </div>

        <div className="card">
          <CardHeader title="Lowest stock" subtitle="Entries closest to running out" />
          <div className="stack-8">
            {lowest.map((e, idx) => (
              <ListRow
                key={e.key}
                leading={<span className="rank">{idx + 1}</span>}
                title={capitalize(e.material)}
                subtitle={e.farmerName}
                trailing={
                  <Badge tone={isLowStock(e) ? 'danger' : 'warning'}>{kg(e.quantity)}</Badge>
                }
              />
            ))}
          </div>
        </div>

        <div className="card">
          <CardHeader title="Most valuable" subtitle="Entries worth the most" />
          <div className="stack-8">
            {valuable.map((e, idx) => (
              <ListRow
                key={e.key}
                leading={<span className="rank">{idx + 1}</span>}
                title={capitalize(e.material)}
                subtitle={`${kg(e.quantity)} × ${rupees(e.rate)}`}
                trailing={<Badge tone="violet">{rupeesWhole(e.finalPrice)}</Badge>}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
