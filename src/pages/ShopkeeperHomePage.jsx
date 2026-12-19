import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import {
  Badge,
  Banner,
  EmptyState,
  FormField,
  IconChip,
  LoadError,
  LoadingState,
  Modal,
  PageHeader,
  SearchBox,
  StockBadge,
} from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getMaterialData, placeOrder } from '../services/dataService';
import { capitalize, kg, parseDouble, rupees, sanitizeIntegerInput } from '../utils/format';

export default function ShopkeeperHomePage({ onNavigate }) {
  const { user, mode, switchToDemo } = useAuth();
  const { toast } = useToast();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMaterialData(mode);
      const available = data
        .filter((e) => e.quantity >= 1)
        .sort((a, b) => a.material.localeCompare(b.material));
      setListings(available);
    } catch (err) {
      setError(err);
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    load();
  }, [load]);

  const categories = useMemo(() => {
    const present = Array.from(new Set(listings.map((e) => e.type))).sort();
    return ['All', ...present];
  }, [listings]);

  useEffect(() => {
    if (!categories.includes(category)) setCategory('All');
  }, [categories, category]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((e) => {
      const catOk = category === 'All' || e.type === category;
      const qOk =
        !q ||
        e.material.toLowerCase().includes(q) ||
        e.farmerName.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [listings, category, search]);

  return (
    <div className="page">
      <PageHeader
        title="Marketplace"
        subtitle="Fresh produce listed by farmers. Prices are per kg."
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('orders')}
            >
              <Icon name="clipboard" size={16} />
              My orders
            </button>
            <button type="button" className="btn btn-secondary" onClick={load}>
              <Icon name="refresh" size={16} />
              Refresh
            </button>
          </>
        }
      />

      <div className="toolbar-plain">
        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Search produce or farmer"
        />
        <div className="chips">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${category === cat ? 'selected' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="toolbar-spacer" />
        {!loading && !error && (
          <span className="caption">
            {shown.length} {shown.length === 1 ? 'listing' : 'listings'}
          </span>
        )}
      </div>

      {loading ? (
        <LoadingState message="Loading fresh listings…" />
      ) : error ? (
        <div className="card">
          <LoadError
            message={error.message}
            onRetry={load}
            onDemo={mode === 'postgres' ? switchToDemo : undefined}
          />
        </div>
      ) : listings.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="store"
            title="Nothing listed right now"
            message="Check back soon — farmers add fresh produce regularly."
          />
        </div>
      ) : shown.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="search"
            title="No matches"
            message="Try a different search term or category."
          />
        </div>
      ) : (
        <div className="marketplace-grid">
          {shown.map((e) => (
            <div key={e.key} className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Badge tone="neutral">{e.type}</Badge>
                <StockBadge quantity={e.quantity} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <h2 className="h2">{capitalize(e.material)}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--dv-text-muted)' }}>
                  <Icon name="user" size={14} />
                  <span className="caption">{e.farmerName}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span className="price">{rupees(e.rate)}</span>
                  <span className="price-unit">/ kg</span>
                </div>
                <span className="caption">{kg(e.quantity)} available</span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={() => setSelected(e)}
              >
                <Icon name="cart" size={16} />
                Buy
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <BuyModal
          entry={selected}
          defaultName={user?.name && user.name !== 'User' ? user.name : ''}
          mode={mode}
          onClose={() => setSelected(null)}
          onPlaced={(qty) => {
            setSelected(null);
            toast(
              `Order placed: ${kg(qty)} of ${capitalize(selected.material)} for ${rupees(qty * selected.rate)}.`,
              'success',
            );
            load();
          }}
          onConflict={load}
        />
      )}
    </div>
  );
}

function BuyModal({ entry, defaultName, mode, onClose, onPlaced, onConflict }) {
  const max = Math.floor(entry.quantity);
  const [name, setName] = useState(defaultName);
  const [address, setAddress] = useState('');
  const [qty, setQty] = useState('');
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [placing, setPlacing] = useState(false);

  const qtyNum = Math.floor(parseDouble(qty));
  const total = Math.max(qtyNum, 0) * entry.rate;

  const handleQtyChange = (val) => {
    const clean = sanitizeIntegerInput(val, 7);
    if (clean === null) return;
    setQty(clean);
    const q = Math.floor(parseDouble(clean));
    setErrors((prev) => ({
      ...prev,
      qty: q > max ? `Only ${kg(max)} available.` : undefined,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBanner(null);
    const n = name.trim();
    const ad = address.trim();
    const nextErr = {};
    if (!n) nextErr.name = 'Enter your name.';
    if (!ad) nextErr.address = 'Enter a delivery address.';
    if (qtyNum < 1) nextErr.qty = 'Enter at least 1 kg.';
    else if (qtyNum > max) nextErr.qty = `Only ${kg(max)} available.`;
    setErrors(nextErr);
    if (Object.keys(nextErr).length) return;

    setPlacing(true);
    try {
      await placeOrder(mode, { customerName: n, address: ad, entry, quantity: qtyNum });
      onPlaced(qtyNum);
    } catch (err) {
      setBanner(err.message || 'Could not place order.');
      onConflict?.();
    } finally {
      setPlacing(false);
    }
  };

  return (
    <Modal title="Place order" onClose={placing ? undefined : onClose}>
      <div className="list-row">
        <IconChip icon="leaf" tone="success" size={40} />
        <div className="list-row-text">
          <span className="h3">{capitalize(entry.material)}</span>
          <span className="caption">
            {entry.type} · from {entry.farmerName}
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="row-title">{rupees(entry.rate)}</div>
          <div className="caption">per kg</div>
        </div>
      </div>

      {banner && <Banner tone="danger">{banner}</Banner>}

      <form onSubmit={handleSubmit} className="stack-16" noValidate>
        <FormField label="Your name" htmlFor="buy-name" error={errors.name}>
          <input
            id="buy-name"
            className={`input ${errors.name ? 'error' : ''}`}
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={placing}
            autoFocus={!defaultName}
          />
        </FormField>

        <FormField label="Delivery address" htmlFor="buy-address" error={errors.address}>
          <input
            id="buy-address"
            className={`input ${errors.address ? 'error' : ''}`}
            placeholder="Where should we deliver?"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={placing}
          />
        </FormField>

        <FormField
          label="Quantity (kg)"
          htmlFor="buy-qty"
          hint={`Up to ${kg(max)} available`}
          error={errors.qty}
        >
          <input
            id="buy-qty"
            inputMode="numeric"
            className={`input ${errors.qty ? 'error' : ''}`}
            placeholder={`1 – ${max}`}
            value={qty}
            onChange={(e) => handleQtyChange(e.target.value)}
            disabled={placing}
            autoFocus={Boolean(defaultName)}
          />
        </FormField>

        <hr className="divider" />

        <div className="summary-row">
          <span className="body">Order total</span>
          <span className="total-amount">{rupees(total)}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={placing}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={placing}>
            <Icon name="checkCircle" size={16} />
            {placing ? 'Placing order…' : 'Place order'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
