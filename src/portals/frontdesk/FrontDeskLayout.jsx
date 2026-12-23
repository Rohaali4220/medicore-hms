import { NavLink, useNavigate } from 'react-router-dom';
import { SessionManager } from '../../services/SessionManager.js';

/** FrontDeskLayout — sidebar. Owner: Roha Ali. */
export default function FrontDeskLayout({ children }) {
  const navigate = useNavigate();
  const user = SessionManager.getUser();

  function onSignOut() {
    SessionManager.signOut();
    navigate('/frontdesk/login', { replace: true });
  }

  const navItems = [
    { to: '/frontdesk/queue',      label: 'Walk-In Queue' },     // FR-F2
    { to: '/frontdesk/admit',      label: 'Admission' },         // FR-F3
    { to: '/frontdesk/discharge',  label: 'Discharge' },         // FR-F4
    { to: '/frontdesk/insurance',  label: 'Insurance Claims' },  // FR-F5
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-60 bg-white border-r border-slate-200 p-4 flex flex-col">
        <div className="text-xl font-bold text-brand-700 mb-1">MediCore</div>
        <div className="text-xs text-slate-500 mb-6">Front Desk Portal</div>
        <nav className="flex-1 space-y-1">
          {navItems.map((n) => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-sm ${
                  isActive ? 'bg-brand-50 text-brand-700 font-semibold'
                           : 'text-slate-600 hover:bg-slate-100'
                }`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-6 text-xs text-slate-500">
          Signed in as <b>{user?.name ?? 'front desk'}</b>
        </div>
        <button onClick={onSignOut} className="mt-3 text-sm text-red-600 hover:underline text-left">
          Sign out
        </button>
      </aside>

      <section className="flex-1 p-8 overflow-y-auto">{children}</section>
    </div>
  );
}
