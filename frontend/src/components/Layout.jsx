import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, FilePlus, Settings, ChevronDown, Scale } from 'lucide-react';
import { useOrg } from '../context/OrgContext';
import { useState } from 'react';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/cases', label: 'Cases', icon: FolderKanban },
  { to: '/cases/new', label: 'New Case', icon: FilePlus },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children }) {
  const location = useLocation();
  const { orgs, currentOrg, currentUser, switchOrg } = useOrg();
  const [orgOpen, setOrgOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Nav */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Scale className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-900 text-lg tracking-tight">AARbDesk</span>
            </div>

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-1">
              {NAV.map(({ to, label, icon: Icon }) => {
                const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to) && !(to === '/cases' && location.pathname === '/cases/new');
                return (
                  <Link key={to} to={to} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${active ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}>
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                );
              })}
            </div>

            {/* Org switcher */}
            <div className="relative">
              <button
                onClick={() => setOrgOpen(o => !o)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                  {currentOrg?.name?.[0] || '?'}
                </div>
                <span className="hidden sm:block max-w-[140px] truncate">{currentOrg?.name || 'Select Org'}</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>
              {orgOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                  <div className="px-3 py-2 border-b border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Switch Organization</p>
                  </div>
                  {orgs.map(org => (
                    <button key={org.id} onClick={() => { switchOrg(org); setOrgOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors
                        ${org.id === currentOrg?.id ? 'text-primary-700 font-medium' : 'text-gray-700'}`}>
                      <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {org.name[0]}
                      </div>
                      <div>
                        <p className="font-medium">{org.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{org.plan} plan</p>
                      </div>
                      {org.id === currentOrg?.id && <span className="ml-auto text-primary-600">✓</span>}
                    </button>
                  ))}
                  {currentUser && (
                    <>
                      <div className="px-3 py-2 border-t border-gray-100 mt-1">
                        <p className="text-xs text-gray-500">Signed in as <span className="font-medium text-gray-700">{currentUser.name}</span></p>
                        <p className="text-xs text-gray-400">{currentUser.role}</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile nav */}
          <div className="md:hidden flex gap-1 pb-2 overflow-x-auto">
            {NAV.map(({ to, label, icon: Icon }) => {
              const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to) && !(to === '/cases' && location.pathname === '/cases/new');
              return (
                <Link key={to} to={to} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors
                  ${active ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
