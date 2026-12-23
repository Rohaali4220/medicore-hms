import { NavLink, useNavigate, Link } from 'react-router-dom';
import { Heart, LogOut, Bell } from 'lucide-react';
import { SessionManager } from '../services/SessionManager.js';

/**
 * PortalShell — shared layout for every signed-in portal.
 * Replaces the per-portal Layout components with one polished shell that
 * takes a title, a nav list (with icons) and a default-redirect path.
 *
 * Owner: Roha Ali (shared UI).
 */
export default function PortalShell({
  portalName, portalSubtitle, loginPath, navItems, children, accent = 'bg-brand-600',
}) {
  const navigate = useNavigate();
  const user = SessionManager.getUser();

  function onSignOut() {
    SessionManager.signOut();
    navigate(loginPath, { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-64 bg-white border-r border-slate-200 p-5 flex flex-col">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <div className={`w-10 h-10 rounded-xl ${accent} grid place-items-center text-white shadow-soft`}>
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-slate-900 leading-tight">MediCore</div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wider">{portalName}</div>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {navItems.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              {n.icon && <n.icon className="w-4 h-4 flex-shrink-0" />}
              <span>{n.label}</span>
              {n.badge > 0 && (
                <span className="ml-auto badge bg-brand-100 text-brand-700">{n.badge}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white font-bold text-xs">
              {(user?.name ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-800 truncate">{user?.name ?? 'User'}</div>
              <div className="text-[11px] text-slate-500">{portalSubtitle ?? user?.role}</div>
            </div>
          </div>
          <button onClick={onSignOut} className="mt-3 flex items-center gap-2 text-xs text-slate-500 hover:text-red-600 transition-colors">
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>
      </aside>

      <section className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-6xl">{children}</div>
      </section>
    </div>
  );
}
