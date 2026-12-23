import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { SessionManager } from '../services/SessionManager.js';
import usersSeed from '../data/users.json';

/**
 * PortalLogin — shared login form used by every portal.
 * Owner: Roha Ali (shared UI).
 */
export default function PortalLogin({
  portalName, role, afterLoginPath, accentFrom, accentTo, icon: Icon, hint, extraFooter,
}) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  function onSubmit(e) {
    e.preventDefault();
    setError(null);
    const user = usersSeed.find(
      (u) => u.role === role && u.username === username.trim() && u.password === password
    );
    if (!user) { setError(`Invalid ${portalName.toLowerCase()} credentials.`); return; }
    const { password: _, ...safe } = user;
    SessionManager.signIn(safe);
    navigate(afterLoginPath, { replace: true });
  }

  return (
    <main className="min-h-screen bg-hero flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 mb-6 text-slate-600 hover:text-slate-900">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white shadow-soft">
            <Heart className="w-4.5 h-4.5" />
          </div>
          <span className="font-semibold">MediCore</span>
        </Link>

        <div className="card p-8">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${accentFrom} ${accentTo} grid place-items-center text-white shadow-soft mb-4`}>
            {Icon && <Icon className="w-6 h-6" />}
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{portalName}</h1>
          <p className="text-sm text-slate-500 mt-1">{hint ?? `Sign in to the ${portalName.toLowerCase()} portal.`}</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <input className="input" value={username}
                onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input type="password" className="input" value={password}
                onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-lg p-3">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full">
              Sign in <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {extraFooter}

          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="text-xs text-slate-500">
              Demo credentials are in <code className="text-slate-700">src/data/users.json</code>.
            </div>
          </div>
        </div>

        <Link to="/" className="mt-5 block text-center text-sm text-slate-500 hover:text-slate-900">
          ← Back to home
        </Link>
      </div>
    </main>
  );
}
