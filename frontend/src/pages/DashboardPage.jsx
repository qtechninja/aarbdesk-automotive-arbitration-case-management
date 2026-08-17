import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle, Clock, FolderKanban, TrendingUp, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { useOrg } from '../context/OrgContext';
import { StatusBadge, OverdueBadge } from '../components/ui/Badge';
import { LoadingPage } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';

function StatCard({ icon: Icon, iconBg, label, value, sub }) {
  return (
    <div className="card card-body flex items-start gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function StatusBar({ byStatus }) {
  const STATUSES = ['New', 'Under Review', 'Pending Decision', 'Resolved', 'Denied'];
  const COLORS = {
    'New': 'bg-blue-500',
    'Under Review': 'bg-amber-500',
    'Pending Decision': 'bg-purple-500',
    'Resolved': 'bg-emerald-500',
    'Denied': 'bg-red-500',
  };
  const total = byStatus.reduce((s, r) => s + r.count, 0) || 1;
  const map = Object.fromEntries(byStatus.map(r => [r.status, r.count]));

  return (
    <div className="card card-body">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">Cases by Status</h3>
      <div className="flex rounded-full overflow-hidden h-3 mb-4">
        {STATUSES.map(s => map[s] > 0 && (
          <div key={s} className={`${COLORS[s]} h-3`} style={{ width: `${(map[s] / total) * 100}%` }} title={`${s}: ${map[s]}`} />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {STATUSES.map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${COLORS[s]} flex-shrink-0`} />
            <span className="text-xs text-gray-600">{s}</span>
            <span className="text-xs font-semibold text-gray-900 ml-auto">{map[s] || 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(deadline, status) {
  if (!deadline || ['Resolved', 'Denied'].includes(status)) return false;
  return new Date(deadline) < new Date();
}

export default function DashboardPage() {
  const { currentOrg } = useOrg();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!currentOrg) return;
    setLoading(true);
    api.get(`/dashboard?org=${currentOrg.id}`)
      .then(res => setData(res.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [currentOrg?.id]);

  if (!currentOrg) return <LoadingPage />;
  if (loading) return <LoadingPage />;
  if (error) return (
    <div className="card card-body text-center text-red-600">
      <p>Failed to load dashboard: {error}</p>
      <button className="btn-secondary mt-3" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{currentOrg.name}</h1>
        <p className="text-sm text-gray-500 mt-0.5">Arbitration case overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FolderKanban} iconBg="bg-blue-50 text-blue-600" label="Open Cases" value={data.totalOpen} sub="currently active" />
        <StatCard icon={AlertTriangle} iconBg="bg-red-50 text-red-500" label="Overdue" value={data.overdue} sub="past deadline" />
        <StatCard icon={CheckCircle} iconBg="bg-emerald-50 text-emerald-600" label="Resolved" value={data.resolved} sub="successfully closed" />
        <StatCard icon={TrendingUp} iconBg="bg-purple-50 text-purple-600" label="Avg Resolution" value={data.avgResolutionDays != null ? `${data.avgResolutionDays}d` : '—'} sub="days to resolve" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status breakdown */}
        <StatusBar byStatus={data.byStatus} />

        {/* Overdue cases */}
        <div className="card card-body">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Overdue Cases</h3>
            <Link to="/cases?status=overdue" className="text-xs text-primary-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.overdueCases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle className="w-8 h-8 text-emerald-400 mb-2" />
              <p className="text-sm text-gray-500">No overdue cases</p>
            </div>
          ) : (
            <div className="space-y-2">
              {data.overdueCases.map(c => (
                <Link key={c.id} to={`/cases/${c.id}`}
                  className="flex items-center justify-between p-3 rounded-lg border border-red-100 bg-red-50/50 hover:bg-red-50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{c.case_number}</p>
                    <p className="text-xs text-gray-500">{c.year} {c.make} {c.model} · {c.buyer_name}</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <OverdueBadge />
                    <p className="text-xs text-gray-400">Due {formatDate(c.deadline)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent cases */}
      <div className="card">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Recent Cases</h3>
          <Link to="/cases" className="text-xs text-primary-600 hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {data.recentCases.length === 0 ? (
          <div className="card-body">
            <EmptyState title="No cases yet" message="Create your first case to get started." action={<Link to="/cases/new" className="btn-primary text-sm">New Case</Link>} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Case #</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Vehicle</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Claim Type</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.recentCases.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => window.location.href = `/cases/${c.id}`}>
                    <td className="px-6 py-3 font-medium text-primary-600">{c.case_number}</td>
                    <td className="px-4 py-3 text-gray-700">{c.year} {c.make} {c.model}</td>
                    <td className="px-4 py-3 text-gray-500">{c.claim_type || '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3">
                      {isOverdue(c.deadline, c.status)
                        ? <span className="text-red-600 font-medium">{formatDate(c.deadline)}</span>
                        : <span className="text-gray-500">{formatDate(c.deadline)}</span>}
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
