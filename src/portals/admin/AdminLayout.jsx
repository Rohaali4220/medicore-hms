import { NavLink, useNavigate } from 'react-router-dom';
import { SessionManager } from '../../services/SessionManager.js';

/**
 * AdminLayout — sidebar + topbar for every admin screen.
 *
 * Owner: Roha Ali.
 */
export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const user = SessionManager.getUser();

  function onSignOut() {
    SessionManager.signOut();
    navigate('/admin/login', { replace: true });
  }

  const navItems = [
    { to: '/admin/dashboard',           label: 'Dashboard' },
    { to: '/admin/doctors',             label: 'Doctors' },         // FR-A2
    { to: '/admin/departments',         label: 'Departments & Wards' }, // FR-A3
    { to: '/admin/patients',            label: 'Patients' },        // FR-A4
    { to: '/admin/appointments',        label: 'Appointments' },    // FR-A5
    { to: '/admin/billing',             label: 'Billing Rates' },   // FR-A6
    { to: '/admin/audit',               label: 'Audit Log' },       // FR-A8
    { to: '/admin/reports',             label: 'Reports' },         // FR-A9
    { to: '/admin/staff',               label: 'Staff Accounts' },  // FR-A10
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-60 bg-white border-r border-slate-200 p-4 flex flex-col">
        <div className="text-xl font-bold text-brand-700 mb-1">MediCore</div>
        <div className="text-xs text-slate-500 mb-6">Admin Portal</div>
        <nav className="flex-1 space-y-1">
          {navItems.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-sm ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-6 text-xs text-slate-500">
          Signed in as <b>{user?.name ?? 'admin'}</b>
        </div>
        <button
          onClick={onSignOut}
          className="mt-3 text-sm text-red-600 hover:underline text-left"
        >
          Sign out
        </button>
      </aside>

      <section className="flex-1 p-8 overflow-y-auto">{children}</section>
    </div>
  );
}
