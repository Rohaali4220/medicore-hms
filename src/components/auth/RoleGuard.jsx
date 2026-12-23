import { Navigate, useLocation } from 'react-router-dom';
import { SessionManager } from '../../services/SessionManager.js';

/**
 * RoleGuard — route-level role gate.
 *
 * Satisfies the Scope rule:
 *   "Each portal is protected by a role guard. A user can open only the pages
 *    of their own portal."
 *
 * Usage:
 *   <RoleGuard allow="admin" loginPath="/admin/login">
 *     <AdminLayout>...</AdminLayout>
 *   </RoleGuard>
 *
 * Why at the route level (not only inside the UI):
 *   The UI can be bypassed by typing a URL. Guarding the route tree means a
 *   logged-in patient who types /admin/dashboard is redirected to the patient
 *   login, not shown admin screens with hidden buttons.
 *
 * Owner: Roha Ali.
 */
export default function RoleGuard({ allow, loginPath, children }) {
  const location = useLocation();
  const role = SessionManager.getRole();

  if (!SessionManager.isSignedIn()) {
    return <Navigate to={loginPath} replace state={{ from: location }} />;
  }

  // Allow string or array
  const allowed = Array.isArray(allow) ? allow.includes(role) : role === allow;

  if (!allowed) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-8">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="text-slate-600 mt-2">
          Signed in as <b>{role}</b>. This area is for <b>{String(allow)}</b> users.
        </p>
      </main>
    );
  }

  return children;
}
