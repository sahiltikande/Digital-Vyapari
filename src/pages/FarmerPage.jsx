import { useRef, useState } from 'react';
import Icon from '../components/Icon';
import { Badge, CardHeader, FormField, IconChip, PageHeader } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { addMaterialEntry } from '../services/dataService';
import { generateInvoicePdf } from '../services/pdfService';
import { CATEGORIES } from '../utils/constants';
import {
  capitalize,
  isEmail,
  kg,
  parseDouble,
  rupees,
  sanitizeDecimalInput,
} from '../utils/format';

export default function FarmerPage() {
  const { mode } = useAuth();
  const { toast } = useToast();
  const nameRef = useRef(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('');
  const [material, setMaterial] = useState('');
  const [qty, setQty] = useState('');
  const [rate, setRate] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState(null);
  const [dirtyAfterSave, setDirtyAfterSave] = useState(false);

  const qtyNum = parseDouble(qty);
  const rateNum = parseDouble(rate);
  const total = qtyNum * rateNum;

  const markEdited = () => {
    if (savedRecord) {
      setSavedRecord(null);
      setDirtyAfterSave(true);
    }
  };

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = "Enter the farmer's name.";
    if (email.trim() && !isEmail(email)) next.email = 'Enter a valid email or leave it empty.';
    if (!category) next.category = 'Choose a category.';
    if (!material.trim()) next.material = 'Enter the produce name.';
    if (parseDouble(qty) <= 0) next.qty = 'Quantity must be more than 0.';
    if (parseDouble(rate) <= 0) next.rate = 'Rate must be more than 0.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || savedRecord) return; // already saved: pressing Enter again must not duplicate it
    if (!validate()) return;

    const payload = {
      name: name.trim(),
      email: email.trim(),
      address: address.trim(),
      type: category,
      material: material.trim().toLowerCase(),
      quantity: qtyNum,
      rate: rateNum,
    };

    setSaving(true);
    try {
      await addMaterialEntry(mode, payload);
      setSavedRecord({ ...payload, total: payload.quantity * payload.rate });
      setDirtyAfterSave(false);
      toast(
        `Saved ${kg(payload.quantity)} of ${capitalize(payload.material)} from ${payload.name}.`,
        'success',
      );
    } catch (err) {
      toast(err.message || 'Could not save the entry.', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleInvoice = () => {
    if (!savedRecord) return;
    try {
      const fileName = generateInvoicePdf(savedRecord);
      toast(`Invoice downloaded as ${fileName}.`, 'success');
    } catch (err) {
      toast(`Couldn't create the invoice: ${err.message}`, 'danger');
    }
  };

  const handleClear = () => {
    setName('');
    setEmail('');
    setAddress('');
    setCategory('');
    setMaterial('');
    setQty('');
    setRate('');
    setErrors({});
    setSavedRecord(null);
    setDirtyAfterSave(false);
    nameRef.current?.focus();
  };

  return (
    <div className="page">
      <PageHeader
        title="New supply entry"
        subtitle="Record produce received from a farmer, then download an invoice."
      />

      <form className="supply-layout" onSubmit={handleSave} noValidate>
        <div className="card stack-20">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <IconChip icon="user" tone="success" size={36} />
            <div>
              <h2 className="h2">Farmer details</h2>
              <p className="caption">Who supplied the produce</p>
            </div>
          </div>

          <div className="form-grid-2">
            <FormField label="Farmer name" htmlFor="f-name" error={errors.name}>
              <input
                ref={nameRef}
                id="f-name"
                className={`input ${errors.name ? 'error' : ''}`}
                placeholder="e.g. Ramesh Patil"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  markEdited();
                }}
              />
            </FormField>

            <FormField label="Email (optional)" htmlFor="f-email" error={errors.email}>
              <input
                id="f-email"
                type="email"
                className={`input ${errors.email ? 'error' : ''}`}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  markEdited();
                }}
              />
            </FormField>

            <FormField
              label="Address (optional)"
              htmlFor="f-address"
              error={errors.address}
              className="col-span-2"
            >
              <input
                id="f-address"
                className="input"
                placeholder="Village, taluka, district"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  markEdited();
                }}
              />
            </FormField>
          </div>

          <hr className="divider" />

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <IconChip icon="package" tone="success" size={36} />
            <div>
              <h2 className="h2">Produce details</h2>
              <p className="caption">What was supplied, and at what rate</p>
            </div>
          </div>

          <div className="form-grid-2">
            <FormField label="Category" htmlFor="f-category" error={errors.category}>
              <select
                id="f-category"
                className={`select ${errors.category ? 'error' : ''}`}
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  markEdited();
                }}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Produce" htmlFor="f-material" error={errors.material}>
              <input
                id="f-material"
                className={`input ${errors.material ? 'error' : ''}`}
                placeholder="e.g. Tomato"
                value={material}
                onChange={(e) => {
                  setMaterial(e.target.value);
                  markEdited();
                }}
              />
            </FormField>

            <FormField label="Quantity (kg)" htmlFor="f-qty" error={errors.qty}>
              <input
                id="f-qty"
                inputMode="decimal"
                className={`input ${errors.qty ? 'error' : ''}`}
                placeholder="0"
                value={qty}
                onChange={(e) => {
                  const clean = sanitizeDecimalInput(e.target.value);
                  if (clean !== null) {
                    setQty(clean);
                    markEdited();
                  }
                }}
              />
            </FormField>

            <FormField label="Rate (₹ per kg)" htmlFor="f-rate" error={errors.rate}>
              <input
                id="f-rate"
                inputMode="decimal"
                className={`input ${errors.rate ? 'error' : ''}`}
                placeholder="0.00"
                value={rate}
                onChange={(e) => {
                  const clean = sanitizeDecimalInput(e.target.value);
                  if (clean !== null) {
                    setRate(clean);
                    markEdited();
                  }
                }}
              />
            </FormField>
          </div>
        </div>

        <div className="card">
          <CardHeader
            title="Summary"
            trailing={savedRecord ? <Badge tone="success">Saved</Badge> : null}
          />

          <div className="summary-row">
            <span className="body">Produce</span>
            <span className="row-title">{material.trim() ? capitalize(material.trim()) : '—'}</span>
          </div>
          <div className="summary-row">
            <span className="body">Quantity</span>
            <span className="row-title">{qtyNum > 0 ? kg(qtyNum) : '—'}</span>
          </div>
          <div className="summary-row">
            <span className="body">Rate</span>
            <span className="row-title">{rateNum > 0 ? `${rupees(rateNum)} / kg` : '—'}</span>
          </div>

          <hr className="divider" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span className="caption">Total amount</span>
            <span className="total-amount">{rupees(total)}</span>
          </div>

          <div className="stack-10">
            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={saving || Boolean(savedRecord)}
            >
              <Icon name="checkCircle" size={16} />
              {saving ? 'Saving…' : savedRecord ? 'Saved' : 'Save entry'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-full"
              disabled={!savedRecord}
              onClick={handleInvoice}
            >
              <Icon name="fileText" size={16} />
              Download invoice
            </button>
            <button type="button" className="btn btn-ghost btn-full" onClick={handleClear}>
              <Icon name="x" size={16} />
              Clear form
            </button>
          </div>

          <p className="caption">
            {savedRecord
              ? 'Saved. You can download the invoice or clear the form for the next entry.'
              : dirtyAfterSave
                ? 'You changed the form. Saving again adds it as a new entry.'
                : 'Save the entry to enable the invoice.'}
          </p>
        </div>
      </form>
    </div>
  );
}
