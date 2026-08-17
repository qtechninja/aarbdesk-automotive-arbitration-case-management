import { useOrg } from '../context/OrgContext';
import { RoleBadge } from '../components/ui/Badge';
import { LoadingPage } from '../components/ui/Loading';
import { Building2, Users, CreditCard } from 'lucide-react';

export default function SettingsPage() {
  const { currentOrg, currentUser, orgs, users, switchOrg, switchUser } = useOrg();

  if (!currentOrg) return <LoadingPage />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Organization and user management</p>
      </div>

      {/* Org info */}
      <div className="card card-body space-y-4">
        <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-gray-400" /> Organization
        </h2>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-gray-500">Name</dt><dd className="font-medium text-gray-900">{currentOrg.name}</dd></div>
          <div><dt className="text-gray-500">Slug</dt><dd className="font-mono text-gray-700">{currentOrg.slug}</dd></div>
          <div>
            <dt className="text-gray-500 flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" /> Plan</dt>
            <dd className="capitalize"><span className="badge-primary badge">{currentOrg.plan}</span></dd>
          </div>
          <div><dt className="text-gray-500">Org ID</dt><dd className="text-gray-700">#{currentOrg.id}</dd></div>
        </dl>
      </div>

      {/* Org switcher */}
      <div className="card card-body space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Demo Organizations</h2>
        <p className="text-xs text-gray-500">Switch between demo orgs to see tenant isolation in action. Each org has completely separate case data.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {orgs.map(org => (
            <button key={org.id} onClick={() => switchOrg(org)}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all
                ${org.id === currentOrg.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0
                ${org.id === currentOrg.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                {org.name[0]}
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{org.name}</p>
                <p className="text-xs text-gray-500 capitalize">{org.plan} plan</p>
              </div>
              {org.id === currentOrg.id && <span className="ml-auto text-xs font-medium text-primary-600">Active</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Users */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-400" />
          <h2 className="text-sm font-semibold text-gray-900">Team Members — {currentOrg.name}</h2>
          <span className="ml-auto text-xs text-gray-400">{users.length} members</span>
        </div>
        <div className="divide-y divide-gray-50">
          {users.map(u => (
            <div key={u.id}
              className={`flex items-center gap-4 px-6 py-3 cursor-pointer hover:bg-gray-50 transition-colors
                ${u.id === currentUser?.id ? 'bg-primary-50/40' : ''}`}
              onClick={() => switchUser(u)}>
              <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                {u.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{u.name}</p>
                <p className="text-xs text-gray-400">{u.email}</p>
              </div>
              <RoleBadge role={u.role} />
              {u.id === currentUser?.id && (
                <span className="text-xs font-medium text-primary-600 ml-2">You</span>
              )}
            </div>
          ))}
        </div>
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
          <p className="text-xs text-gray-400">Click a team member to switch active user. This affects note authorship and status change attribution.</p>
        </div>
      </div>
    </div>
  );
}
