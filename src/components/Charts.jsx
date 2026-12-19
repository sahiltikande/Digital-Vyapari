import { useLayoutEffect, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_COLORS } from '../utils/constants';

const TICK_FONT_SIZE = 11.5;
const Y_AXIS_WIDTH = 52;
const TICK_STYLE = { fill: 'var(--dv-text-muted)', fontSize: TICK_FONT_SIZE };

/** The element's width in px, kept current as the layout changes. */
function useElementWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

let measureCtx = null;

/** Rendered width of an axis label in px, measured with the page's own font. */
function labelWidth(text) {
  const label = String(text ?? '');
  measureCtx ??= document.createElement('canvas').getContext('2d');
  if (!measureCtx) return label.length * 6.5;
  measureCtx.font = `${TICK_FONT_SIZE}px ${getComputedStyle(document.body).fontFamily}`;
  return measureCtx.measureText(label).width;
}

function CustomTooltip({ active, payload, label, formatValue, isPie }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const name = isPie ? item.name : label;
  const val = formatValue ? formatValue(item.value) : item.value;
  const pct = isPie && item.payload?.percent != null
    ? ` (${Math.round(item.payload.percent * 100)}%)`
    : '';
  return (
    <div className="chart-tooltip">
      {name} · {val}
      {pct}
    </div>
  );
}

export function StockBarChart({ data, formatValue }) {
  const [ref, width] = useElementWidth();

  // Recharts silently hides x-axis labels that would overlap, which left bars
  // unlabelled on tablets and phones. If every name can't fit under its bar,
  // lay the bars out sideways so each name gets its own row.
  const widest = data.reduce((max, d) => Math.max(max, labelWidth(d.name)), 0);
  const slot = data.length ? (width - Y_AXIS_WIDTH - 12) / data.length : 0;
  const sideways = width > 0 && data.length > 0 && widest + 10 > slot;
  const nameAxisWidth = Math.min(Math.ceil(widest) + 14, Math.round(width * 0.45));

  return (
    <div
      className="chart-container"
      ref={ref}
      style={sideways ? { height: Math.max(data.length * 36 + 40, 150) } : undefined}
    >
      {/* Mount only once the width is known, so the chart starts in its final
          layout instead of switching (and restarting its animation) on phones */}
      {width > 0 && (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout={sideways ? 'vertical' : 'horizontal'}
          margin={sideways ? { top: 4, right: 16, left: 0, bottom: 4 } : { top: 8, right: 12, left: 0, bottom: 8 }}
        >
          <CartesianGrid
            stroke="var(--dv-border)"
            strokeDasharray="4 4"
            vertical={sideways}
            horizontal={!sideways}
          />
          {sideways ? (
            <XAxis type="number" tick={TICK_STYLE} axisLine={false} tickLine={false} />
          ) : (
            <XAxis
              dataKey="name"
              interval={0}
              tick={TICK_STYLE}
              axisLine={{ stroke: 'var(--dv-border-strong)' }}
              tickLine={false}
            />
          )}
          {sideways ? (
            <YAxis
              type="category"
              dataKey="name"
              interval={0}
              width={nameAxisWidth}
              tick={TICK_STYLE}
              axisLine={{ stroke: 'var(--dv-border-strong)' }}
              tickLine={false}
            />
          ) : (
            <YAxis tick={TICK_STYLE} axisLine={false} tickLine={false} width={Y_AXIS_WIDTH} />
          )}
          <Tooltip
            cursor={{ fill: 'var(--dv-surface-2)' }}
            content={<CustomTooltip formatValue={formatValue} />}
          />
          <Bar
            dataKey="value"
            radius={sideways ? [0, 6, 6, 0] : [6, 6, 0, 0]}
            maxBarSize={sideways ? 22 : 56}
          >
            {data.map((entry, idx) => (
              <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      )}
    </div>
  );
}

function formatShare(share) {
  if (share > 0 && share < 0.005) return '<1%';
  return `${Math.round(share * 100)}%`;
}

export function ValuePieChart({ data, formatValue }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const enriched = data.map((d) => ({
    ...d,
    percent: total > 0 ? d.value / total : 0,
  }));
  const shareByName = new Map(enriched.map((d) => [d.name, d.percent]));

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={enriched}
            dataKey="value"
            nameKey="name"
            cx="42%"
            cy="50%"
            outerRadius="78%"
            startAngle={90}
            endAngle={-270}
            stroke="var(--dv-surface)"
            strokeWidth={2}
          >
            {enriched.map((entry, idx) => (
              <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip formatValue={formatValue} isPie />} />
          {/* itemSorter={null}: list categories in slice order (largest first)
              instead of Recharts' default alphabetical order */}
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            iconType="square"
            itemSorter={null}
            formatter={(value) => (
              <span className="legend-label">
                {value}
                <span className="legend-share">{formatShare(shareByName.get(value) || 0)}</span>
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
