const STATUS_STYLES = {
  'New': 'bg-blue-50 text-blue-700',
  'Under Review': 'bg-amber-50 text-amber-700',
  'Pending Decision': 'bg-purple-50 text-purple-700',
  'Resolved': 'bg-emerald-50 text-emerald-700',
  'Denied': 'bg-red-50 text-red-700',
};

const ROLE_STYLES = {
  admin: 'bg-primary-50 text-primary-700',
  adjuster: 'bg-gray-100 text-gray-700',
};

export function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-gray-100 text-gray-600';
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>{status}</span>;
}

export function RoleBadge({ role }) {
  const cls = ROLE_STYLES[role] || 'bg-gray-100 text-gray-600';
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>{role}</span>;
}

export function OverdueBadge() {
  return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Overdue</span>;
}
