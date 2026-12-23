import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PatientRepository } from '../../repositories/index.js';
import { SessionManager } from '../../services/SessionManager.js';

/** Patient Registration — FR-P1. Owner: Abdullah Safdar. */
export default function PatientRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', username: '', password: '', dob: '', gender: 'M', contact: '', emergency: '',
  });
  const [error, setError] = useState(null);

  function onSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!form.username.trim() || !form.password) {
      setError('Username and password are required.');
      return;
    }
    const patient = PatientRepository.save({
      id: `u_pat_${Date.now().toString(36)}`,
      name: form.name.trim(),
      username: form.username.trim(),
      password: form.password,
      role: 'patient',
      dob: form.dob,
      gender: form.gender,
      contact: form.contact,
      emergency: form.emergency,
    });
    // Sign them in immediately.
    const { password, ...safe } = patient;
    SessionManager.signIn({ ...safe, role: 'patient' });
    navigate('/patient/home', { replace: true });
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <form onSubmit={onSubmit} className="w-full max-w-lg bg-white p-8 rounded-xl shadow border border-slate-200">
        <h1 className="text-2xl font-bold text-brand-700 mb-1">Register as a Patient</h1>
        <p className="text-sm text-slate-500 mb-6">Create your MediCore account.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input placeholder="Full name" className="px-3 py-2 border border-slate-300 rounded"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Username" className="px-3 py-2 border border-slate-300 rounded"
            value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          <input type="password" placeholder="Password" className="px-3 py-2 border border-slate-300 rounded"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <input type="date" placeholder="DOB" className="px-3 py-2 border border-slate-300 rounded"
            value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          <select className="px-3 py-2 border border-slate-300 rounded"
            value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="M">Male</option>
            <option value="F">Female</option>
            <option value="O">Other</option>
          </select>
          <input placeholder="Contact" className="px-3 py-2 border border-slate-300 rounded"
            value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
          <input placeholder="Emergency contact" className="px-3 py-2 border border-slate-300 rounded md:col-span-2"
            value={form.emergency} onChange={(e) => setForm({ ...form, emergency: e.target.value })} />
        </div>

        {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

        <button type="submit" className="w-full mt-6 py-2 bg-brand-600 text-white font-semibold rounded-md hover:bg-brand-700">
          Create account
        </button>

        <p className="text-xs text-slate-500 mt-4">
          Already have an account? <Link to="/patient/login" className="text-brand-600 hover:underline">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
