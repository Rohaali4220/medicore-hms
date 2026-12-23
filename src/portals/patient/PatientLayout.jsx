import { NavLink, useNavigate } from 'react-router-dom';
import { SessionManager } from '../../services/SessionManager.js';
import { NotificationService } from '../../services/NotificationService.js';

/** PatientLayout — sidebar for every patient screen. Owner: Abdullah Safdar. */
export default function PatientLayout({ children }) {
  const navigate = useNavigate();
  const user = SessionManager.getUser();
  const unread = user ? NotificationService.listFor(user.id, { unreadOnly: true }).length : 0;

  function onSignOut() {
    SessionManager.signOut();
    navigate('/patient/login', { replace: true });
  }

  const navItems = [
    { to: '/patient/home',          label: 'Home' },
    { to: '/patient/doctors',       label: 'Find a Doctor' },     // FR-P2
    { to: '/patient/book',          label: 'Book Appointment' },  // FR-P3
    { to: '/patient/appointments',  label: 'My Appointments' },   // FR-P4
    { to: '/patient/prescriptions', label: 'Prescriptions' },     // FR-P5
    { to: '/patient/history',       label: 'Medical History' },   // FR-P6
    { to: '/patient/bills',         label: 'Bills' },             // FR-P7
    { to: '/patient/insurance',     label: 'Insurance' },         // FR-P9
    { to: '/patient/notifications', label: `Notifications${unread ? ` (${unread})` : ''}` }, // FR-P8
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-60 bg-white border-r border-slate-200 p-4 flex flex-col">
        <div className="text-xl font-bold text-brand-700 mb-1">MediCore</div>
        <div className="text-xs text-slate-500 mb-6">Patient Portal</div>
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
          Signed in as <b>{user?.name ?? 'patient'}</b>
        </div>
        <button onClick={onSignOut} className="mt-3 text-sm text-red-600 hover:underline text-left">
          Sign out
        </button>
      </aside>

      <section className="flex-1 p-8 overflow-y-auto">{children}</section>
    </div>
  );
}
