import { useEffect, useState } from 'react';
import Icon from './Icon';
import { LOW_STOCK_KG } from '../utils/constants';
import { initials } from '../utils/format';

export function LogoMark({ size = 36 }) {
  return (
    <span className="logo-mark" style={{ width: size, height: size }}>
      <Icon name="leaf" size={Math.round(size * 0.55)} />
    </span>
  );
}

export function IconChip({ icon, tone = 'neutral', size = 36 }) {
  return (
    <span className={`icon-chip tone-${tone}`} style={{ width: size, height: size }}>
      <Icon name={icon} size={Math.round(size * 0.5)} />
    </span>
  );
}

export function Badge({ children, tone = 'neutral' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function StockBadge({ quantity }) {
  return Number(quantity) < LOW_STOCK_KG ? (
    <Badge tone="danger">Low stock</Badge>
  ) : (
    <Badge tone="success">In stock</Badge>
  );
}

export function StatusBadge({ status }) {
  const s = String(status || 'pending').toLowerCase();
  if (s === 'completed') return <Badge tone="success">Completed</Badge>;
  if (s === 'cancelled') return <Badge tone="danger">Cancelled</Badge>;
  return <Badge tone="warning">Pending</Badge>;
}

export function Avatar({ name, size = 36 }) {
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function ProfilePhoto({ src, alt, size = 72 }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return <Avatar name={alt} size={size} />;
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="profile-photo"
      onError={() => setFailed(true)}
    />
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-header">
      <div className="stack-8" style={{ gap: 4 }}>
        <h1 className="h1">{title}</h1>
        {subtitle && <p className="subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}

export function CardHeader({ title, subtitle, trailing }) {
  return (
    <div className="card-header">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <h2 className="h2">{title}</h2>
        {subtitle && <p className="caption">{subtitle}</p>}
      </div>
      {trailing}
    </div>
  );
}

export function StatCard({ icon, label, value, caption, tone = 'success' }) {
  return (
    <div className="card stat-card">
      <div className="stat-card-top">
        <IconChip icon={icon} tone={tone} size={36} />
        <span className="body">{label}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div className="kpi-value">{value}</div>
        <div className="caption">{caption}</div>
      </div>
    </div>
  );
}

export function ListRow({ leading, title, subtitle, trailing }) {
  return (
    <div className="list-row">
      {leading}
      <div className="list-row-text">
        <span className="row-title truncate">{title}</span>
        {subtitle && <span className="caption truncate">{subtitle}</span>}
      </div>
      {trailing}
    </div>
  );
}

export function FormField({ label, hint, error, htmlFor, className = '', children }) {
  return (
    <div className={`field ${className}`.trim()}>
      {label && (
        <label className="field-label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <span className="field-error">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}

/**
 * Table header that sorts on click and from the keyboard (Tab + Enter/Space),
 * and tells screen readers the current sort order.
 */
export function SortableTh({ label, sortKey, sort, onSort, numeric = false }) {
  const active = sort.key === sortKey;
  const ariaSort = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
  return (
    <th className={`sortable${numeric ? ' numeric' : ''}`} aria-sort={ariaSort}>
      <button type="button" className="th-sort" onClick={() => onSort(sortKey)}>
        {label}
        {active && (
          <span className="sort-indicator" aria-hidden="true">
            {sort.dir === 'asc' ? '▲' : '▼'}
          </span>
        )}
      </button>
    </th>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="search-box">
      <Icon name="search" size={16} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}

export function Banner({ tone = 'danger', children }) {
  const iconName =
    tone === 'success' ? 'checkCircle' : tone === 'info' ? 'info' : 'alert';
  return (
    <div className={`banner banner-${tone}`} role="alert">
      <Icon name={iconName} size={18} />
      <div className="banner-content">{children}</div>
    </div>
  );
}

export function EmptyState({ icon, title, message, action }) {
  return (
    <div className="empty-state">
      <IconChip icon={icon} tone="neutral" size={48} />
      <h3 className="h3">{title}</h3>
      {message && <p className="caption">{message}</p>}
      {action}
    </div>
  );
}

export function LoadingState({ message = 'Loading…' }) {
  return (
    <div className="empty-state">
      <div className="spinner" />
      <p className="caption">{message}</p>
    </div>
  );
}

export function LoadError({ message, onRetry, onDemo }) {
  return (
    <div className="empty-state">
      <IconChip icon="alert" tone="danger" size={48} />
      <h3 className="h3">Couldn't load data</h3>
      <p className="caption">
        {message || "The server didn't respond in time. Check your internet connection and try again."}
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <Icon name="refresh" size={16} />
          Try again
        </button>
        {onDemo && (
          <button type="button" className="btn btn-primary" onClick={onDemo}>
            Switch to Demo Mode
          </button>
        )}
      </div>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <h2 className="h2">{title}</h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close"
          >
            <Icon name="x" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
