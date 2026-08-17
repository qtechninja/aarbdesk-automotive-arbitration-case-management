import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Lock, Globe, Paperclip, ClipboardList, MessageSquare } from 'lucide-react';
import { api } from '../lib/api';
import { useOrg } from '../context/OrgContext';
import { useToast } from '../components/ui/Toast';
import { StatusBadge, OverdueBadge } from '../components/ui/Badge';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';

const WORKFLOW = ['New', 'Under Review', 'Pending Decision', 'Resolved', 'Denied'];
const TERMINAL = ['Resolved', 'Denied'];

function formatDate(d, time = false) {
  if (!d) return '—';
  const opts = { month: 'short', day: 'numeric', year: 'numeric' };
  if (time) opts.hour = '2-digit', opts.minute = '2-digit';
  return new Date(d).toLocaleDateString('en-US', opts);
}

function isOverdue(deadline, status) {
  if (!deadline || TERMINAL.includes(status)) return false;
  return new Date(deadline) < new Date();
}

function nextStatuses(current) {
  if (current === 'New') return ['Under Review'];
  if (current === 'Under Review') return ['Pending Decision'];
  if (current === 'Pending Decision') return ['Resolved', 'Denied'];
  return [];
}

export default function CaseDetailPage() {
  const { id } = useParams();
  const { currentUser } = useOrg();
  const toast = useToast();
  const [c, setC] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [note, setNote] = useState('');
  const [noteInternal, setNoteInternal] = useState(false);
  const [addingNote, setAddingNote] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [activeTab, setActiveTab] = useState('notes');

  useEffect(() => {
    setLoading(true);
    api.get(`/cases/${id}`)
      .then(res => setC(res.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleStatusChange(newStatus) {
    setUpdatingStatus(true);
    try {
      const res = await api.patch(`/cases/${id}/status`, { status: newStatus, user_id: currentUser?.id });
      setC(res.data);
      toast.show(`Status updated to ${newStatus}`);
    } catch (e) {
      toast.show(e.message, 'error');
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!note.trim()) return;
    setAddingNote(true);
    try {
      await api.post(`/cases/${id}/notes`, { body: note, author_id: currentUser?.id, is_internal: noteInternal });
      toast.show('Note added');
      setNote('');
      setNoteInternal(false);
      const res = await api.get(`/cases/${id}`);
      setC(res.data);
    } catch (e) {
      toast.show(e.message, 'error');
    } finally {
      setAddingNote(false);
    }
  }

  if (loading) return <LoadingPage />;
  if (error) return (
    <div className="card card-body text-center text-red-600">
      <p>Failed to load case: {error}</p>
      <Link to="/cases" className="btn-secondary mt-3 inline-flex">← Back to Cases</Link>
    </div>
  );
  if (!c) return null;

  const nexts = nextStatuses(c.status);
  const overdue = isOverdue(c.deadline, c.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/cases" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Cases
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900">{c.case_number}</h1>
              <StatusBadge status={c.status} />
              {overdue && <OverdueBadge />}
            </div>
            <p className="text-sm text-gray-500 mt-0.5">Created {formatDate(c.created_at)} · Updated {formatDate(c.updated_at)}</p>
          </div>
          {/* Status transitions */}
          {nexts.length > 0 && (
            <div className="flex gap-2">
              {nexts.map(s => (
                <button key={s} onClick={() => handleStatusChange(s)} disabled={updatingStatus}
                  className={`btn-${s === 'Denied' ? 'danger' : 'primary'} gap-2`}>
                  {updatingStatus ? <LoadingSpinner size="sm" /> : <ChevronRight className="w-4 h-4" />}
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: case details */}
        <div className="lg:col-span-1 space-y-4">
          {/* Vehicle info */}
          <div className="card card-body space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">Vehicle</h3>
            <dl className="space-y-2 text-sm">
              {c.vin && <div><dt className="text-gray-500">VIN</dt><dd className="font-mono font-medium text-gray-900 break-all">{c.vin}</dd></div>}
              {(c.year || c.make || c.model) && <div><dt className="text-gray-500">Vehicle</dt><dd className="text-gray-900">{c.year} {c.make} {c.model}</dd></div>}
              {c.auction_name && <div><dt className="text-gray-500">Auction</dt><dd className="text-gray-900">{c.auction_name}</dd></div>}
              {c.claim_type && <div><dt className="text-gray-500">Claim Type</dt><dd className="text-gray-900">{c.claim_type}</dd></div>}
            </dl>
          </div>

          {/* Parties */}
          <div className="card card-body space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">Parties</h3>
            <dl className="space-y-2 text-sm">
              {c.buyer_name && <div><dt className="text-gray-500">Buyer</dt><dd className="text-gray-900">{c.buyer_name}</dd></div>}
              {c.seller_name && <div><dt className="text-gray-500">Seller</dt><dd className="text-gray-900">{c.seller_name}</dd></div>}
            </dl>
          </div>

          {/* Assignment & deadline */}
          <div className="card card-body space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">Assignment</h3>
            <dl className="space-y-2 text-sm">
              <div><dt className="text-gray-500">Assigned To</dt><dd className="text-gray-900">{c.assigned_name || <span className="text-gray-400">Unassigned</span>}</dd></div>
              <div>
                <dt className="text-gray-500">Deadline</dt>
                <dd className={overdue ? 'text-red-600 font-medium' : 'text-gray-900'}>{formatDate(c.deadline)}</dd>
              </div>
            </dl>
          </div>

          {/* Attachments */}
          {c.attachments?.length > 0 && (
            <div className="card card-body space-y-3">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-gray-400" /> Attachments ({c.attachments.length})
              </h3>
              <div className="space-y-1.5">
                {c.attachments.map(a => (
                  <div key={a.id} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 border border-gray-100">
                    <Paperclip className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 truncate">{a.filename}</p>
                      <p className="text-xs text-gray-400">{(a.size_bytes / 1024).toFixed(0)} KB</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: notes/audit */}
        <div className="lg:col-span-2 space-y-4">
          {/* Tabs */}
          <div className="flex gap-1 border-b border-gray-200">
            {[['notes', 'Communications', MessageSquare], ['audit', 'Audit Trail', ClipboardList]].map(([key, label, Icon]) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px
                  ${activeTab === key ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {activeTab === 'notes' && (
            <div className="space-y-3">
              {/* Add note form */}
              <form onSubmit={handleAddNote} className="card card-body space-y-3">
                <textarea
                  className="input-field resize-none"
                  rows={3}
                  placeholder="Add a communication note or internal memo…"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" checked={noteInternal} onChange={e => setNoteInternal(e.target.checked)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                    <Lock className="w-3.5 h-3.5 text-gray-400" /> Internal only
                  </label>
                  <button type="submit" disabled={addingNote || !note.trim()} className="btn-primary">
                    {addingNote ? <LoadingSpinner size="sm" /> : 'Add Note'}
                  </button>
                </div>
              </form>

              {/* Notes list */}
              <div className="space-y-2">
                {c.notes?.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-8">No notes yet.</p>
                )}
                {[...(c.notes || [])].reverse().map(n => (
                  <div key={n.id} className={`card card-body ${n.is_internal ? 'bg-amber-50 border-amber-200' : ''}`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                          {(n.author_name || 'S')[0]}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{n.author_name || 'System'}</span>
                        {n.is_internal && (
                          <span className="flex items-center gap-1 text-xs text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                            <Lock className="w-2.5 h-2.5" /> Internal
                          </span>
                        )}
                        {!n.is_internal && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Globe className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(n.created_at, true)}</span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="card overflow-hidden">
              <div className="divide-y divide-gray-50">
                {c.audit_log?.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No audit entries.</p>}
                {[...(c.audit_log || [])].reverse().map(a => (
                  <div key={a.id} className="px-5 py-3 flex items-start gap-3 hover:bg-gray-50">
                    <div className="w-2 h-2 rounded-full bg-primary-400 mt-1.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">{a.action}</span>
                        {a.from_status && a.to_status && (
                          <span className="text-gray-500"> · {a.from_status} → {a.to_status}</span>
                        )}
                      </p>
                      <p className="text-xs text-gray-400">{a.user_name || 'System'} · {formatDate(a.created_at, true)}</p>
                    </div>
                    {a.to_status && <StatusBadge status={a.to_status} />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
