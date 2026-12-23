import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { SessionManager } from '../../services/SessionManager.js';
import usersSeed from '../../data/users.json';

/** Patient Login — FR-P1. Owner: Abdullah Safdar. */
export default function PatientLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  function onSubmit(e) {
    e.preventDefault();
    setError(null);
    const user = usersSeed.find(
      (u) => u.role === 'patient' && u.username === username.trim() && u.password === password
    );
    if (!user) { setError('Invalid patient credentials.'); return; }
    const { password: _, ...safe } = user;
    SessionManager.signIn(safe);
    navigate('/patient/home', { replace: true });
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-white p-8 rounded-xl shadow border border-slate-200">
        <h1 className="text-2xl font-bold text-brand-700 mb-1">Patient</h1>
        <p className="text-sm text-slate-500 mb-6">Sign in to view your records and book care.</p>

        <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
        <input className="w-full mb-4 px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 outline-none"
          value={username} onChange={(e) => setUsername(e.target.value)} />

        <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
        <input type="password" className="w-full mb-4 px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 outline-none"
          value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        <button type="submit" className="w-full py-2 bg-brand-600 text-white font-semibold rounded-md hover:bg-brand-700">Sign in</button>

        <p className="text-xs text-slate-500 mt-4">
          No account yet? <Link to="/patient/register" className="text-brand-600 hover:underline">Register</Link>
        </p>
      </form>
    </main>
  );
}
