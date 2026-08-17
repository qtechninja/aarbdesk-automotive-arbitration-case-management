import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Plus, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import { useOrg } from '../context/OrgContext';
import { StatusBadge, OverdueBadge } from '../components/ui/Badge';
import { LoadingPage, LoadingRow } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';

const STATUSES = ['All', 'New', 'Under Review', 'Pending Decision', 'Resolved', 'Denied'];

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(deadline, status) {
  if (!deadline || ['Resolved', 'Denied'].includes(status)) return false;
  return new Date(deadline) < new Date();
}

export default function CasesPage() {
  const { currentOrg } = useOrg();
  const [searchParams, setSearchParams] = useSearchParams();
  const [cases, setCases] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const status = searchParams.get('status') || 'All';
  const search = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page')) || 1;
  const pageSize = 15;

  const load = useCallback(() => {
    if (!currentOrg) return;
    setLoading(true);
    const params = new URLSearchParams({ org: currentOrg.id, page });
    if (status !== 'All') params.set('status', status);
    if (search) params.set('search', search);
    api.get(`/cases?${params}`)
      .then(res => { setCases(res.data.cases); setTotal(res.data.total); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [currentOrg?.id, status, search, page]);

  useEffect(() => { load(); }, [load]);

  function setParam(key, val) {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    if (key !== 'page') p.delete('page');
    setSearchParams(p);
  }

  const totalPages = Math.ceil(total / pageSize);

  if (!currentOrg) return <LoadingPage />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cases</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} total cases</p>
        </div>
        <Link to="/cases/new" className="btn-primary">
          <Plus className="w-4 h-4 mr-1.5" /> New Case
        </Link>
      </div>

      {/* Filters */}
      <div className="card card-body flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input-field pl-9"
            placeholder="Search by case #, VIN, buyer, seller, vehicle…"
            value={search}
            onChange={e => setParam('search', e.target.value)}
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {STATUSES.map(s => (
            <button key={s} onClick={() => setParam('status', s === 'All' ? '' : s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                ${status === s || (s === 'All' && !status) ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {error ? (
        <div className="card card-body text-center text-red-600">
          <p>Failed to load cases: {error}</p>
          <button className="btn-secondary mt-3" onClick={load}>Retry</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Case #</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Vehicle</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Buyer / Seller</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Claim Type</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Deadline</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Assigned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => <LoadingRow key={i} cols={7} />)
                ) : cases.length === 0 ? (
                  <tr><td colSpan={7}>
                    <EmptyState title="No cases found" message="Try adjusting your filters or create a new case."
                      action={<Link to="/cases/new" className="btn-primary text-sm">New Case</Link>} />
                  </td></tr>
                ) : cases.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors cursor-pointer group"
                    onClick={() => window.location.href = `/cases/${c.id}`}>
                    <td className="px-6 py-3">
                      <span className="font-medium text-primary-600 group-hover:underline">{c.case_number}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {c.year} {c.make} {c.model}
                      {c.vin && <p className="text-xs text-gray-400 font-mono">{c.vin}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <p>{c.buyer_name || '—'}</p>
                      {c.seller_name && <p className="text-xs text-gray-400">{c.seller_name}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{c.claim_type || '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className={isOverdue(c.deadline, c.status) ? 'text-red-600 font-medium' : 'text-gray-500'}>
                          {formatDate(c.deadline)}
                        </span>
                        {isOverdue(c.deadline, c.status) && <OverdueBadge />}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{c.assigned_name || <span className="text-gray-300">Unassigned</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50">
              <p className="text-xs text-gray-500">Page {page} of {totalPages} · {total} cases</p>
              <div className="flex gap-1">
                <button disabled={page <= 1} onClick={() => setParam('page', page - 1)}
                  className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-white transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button disabled={page >= totalPages} onClick={() => setParam('page', page + 1)}
                  className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-white transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
