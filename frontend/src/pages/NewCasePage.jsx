import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useOrg } from '../context/OrgContext';
import { useToast } from '../components/ui/Toast';
import { LoadingSpinner } from '../components/ui/Loading';

const CLAIM_TYPES = ['Mechanical Defect', 'Undisclosed Damage', 'Title/Ownership Dispute', 'Odometer Rollback', 'Flood/Salvage History', 'Misrepresentation'];

const SAMPLE_EMAIL = `From: Robert Chen <rchen@sunrisemotors.com>
To: arbitration@auctionhousea.com
Subject: Arbitration Claim - 2022 Honda Accord

Dear Arbitration Team,

I am submitting this claim regarding a 2022 Honda Accord (VIN: 1HGBH41JXMN109186) purchased at Manheim Atlanta on November 10, 2024.

Buyer: Sunrise Motors
Seller: First Auto LLC

The vehicle was advertised as having no prior mechanical issues. However, within two weeks of purchase our mechanic identified significant transmission damage consistent with prior collision repair, which was not disclosed at auction.

This is a claim for Mechanical Defect. We are seeking reimbursement of repair costs totaling $3,200.

Please confirm receipt of this claim.

Regards,
Robert Chen
Sunrise Motors`;

function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{error}</p>}
    </div>
  );
}

export default function NewCasePage() {
  const { currentOrg, currentUser, users } = useOrg();
  const navigate = useNavigate();
  const toast = useToast();

  const [emailText, setEmailText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    vin: '', year: '', make: '', model: '', auction_name: '',
    buyer_name: '', seller_name: '', claim_type: '', deadline: '',
    assigned_to: currentUser?.id || '',
  });

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: null })); }

  async function parseEmail() {
    if (!emailText.trim()) return;
    setParsing(true);
    try {
      const res = await api.post('/cases/parse-email', { text: emailText });
      const d = res.data;
      setForm(f => ({
        ...f,
        vin: d.vin || f.vin,
        year: d.year ? String(d.year) : f.year,
        make: d.make || f.make,
        model: d.model || f.model,
        auction_name: d.auction_name || f.auction_name,
        buyer_name: d.buyer_name || f.buyer_name,
        seller_name: d.seller_name || f.seller_name,
        claim_type: d.claim_type || f.claim_type,
      }));
      toast.show('Email parsed — review and complete the form below');
    } catch (e) {
      toast.show('Parse failed: ' + e.message, 'error');
    } finally {
      setParsing(false);
    }
  }

  function validate() {
    const errs = {};
    if (!form.buyer_name.trim()) errs.buyer_name = 'Buyer name is required';
    if (!form.claim_type) errs.claim_type = 'Claim type is required';
    if (form.vin && form.vin.length !== 17) errs.vin = 'VIN must be 17 characters';
    if (form.year && (isNaN(form.year) || form.year < 1900 || form.year > 2030)) errs.year = 'Invalid year';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const res = await api.post('/cases', {
        org_id: currentOrg.id,
        ...form,
        year: form.year ? parseInt(form.year) : null,
        assigned_to: form.assigned_to ? parseInt(form.assigned_to) : null,
        user_id: currentUser?.id,
      });
      toast.show(`Case ${res.data.case_number} created`);
      navigate(`/cases/${res.data.id}`);
    } catch (e) {
      toast.show('Failed to create case: ' + e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link to="/cases" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Cases
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">New Arbitration Case</h1>
        <p className="text-sm text-gray-500 mt-0.5">Paste a claim email to auto-fill, or fill in the form manually.</p>
      </div>

      {/* Email intake */}
      <div className="card card-body space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" /> Email Intake (Auto-Parse)
          </h2>
          <button type="button" onClick={() => setEmailText(SAMPLE_EMAIL)}
            className="text-xs text-primary-600 hover:underline">Use sample email</button>
        </div>
        <textarea
          className="input-field resize-none font-mono text-xs"
          rows={8}
          placeholder="Paste raw email text here and click Parse…"
          value={emailText}
          onChange={e => setEmailText(e.target.value)}
        />
        <div className="flex justify-end">
          <button type="button" onClick={parseEmail} disabled={parsing || !emailText.trim()} className="btn-secondary gap-2">
            {parsing ? <LoadingSpinner size="sm" /> : <Sparkles className="w-4 h-4 text-amber-500" />}
            {parsing ? 'Parsing…' : 'Parse Email'}
          </button>
        </div>
      </div>

      {/* Case form */}
      <form onSubmit={handleSubmit} className="card card-body space-y-6">
        <h2 className="text-sm font-semibold text-gray-900">Case Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="VIN" error={errors.vin}>
            <input className="input-field font-mono uppercase" value={form.vin} onChange={e => set('vin', e.target.value.toUpperCase())}
              placeholder="17-character VIN" maxLength={17} />
          </Field>
          <Field label="Year" error={errors.year}>
            <input className="input-field" type="number" value={form.year} onChange={e => set('year', e.target.value)}
              placeholder="e.g. 2022" min={1990} max={2030} />
          </Field>
          <Field label="Make">
            <input className="input-field" value={form.make} onChange={e => set('make', e.target.value)} placeholder="e.g. Honda" />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Model">
            <input className="input-field" value={form.model} onChange={e => set('model', e.target.value)} placeholder="e.g. Accord" />
          </Field>
          <Field label="Auction Name">
            <input className="input-field" value={form.auction_name} onChange={e => set('auction_name', e.target.value)} placeholder="e.g. Manheim Atlanta" />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Buyer Name" required error={errors.buyer_name}>
            <input className="input-field" value={form.buyer_name} onChange={e => set('buyer_name', e.target.value)} placeholder="Buyer / claimant name" />
          </Field>
          <Field label="Seller Name">
            <input className="input-field" value={form.seller_name} onChange={e => set('seller_name', e.target.value)} placeholder="Seller / respondent name" />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Claim Type" required error={errors.claim_type}>
            <select className="input-field" value={form.claim_type} onChange={e => set('claim_type', e.target.value)}>
              <option value="">Select claim type…</option>
              {CLAIM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Deadline">
            <input className="input-field" type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
          </Field>
        </div>

        <Field label="Assign To">
          <select className="input-field" value={form.assigned_to} onChange={e => set('assigned_to', e.target.value)}>
            <option value="">Unassigned</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
          </select>
        </Field>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
          <Link to="/cases" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? <LoadingSpinner size="sm" /> : 'Create Case'}
          </button>
        </div>
      </form>
    </div>
  );
}
