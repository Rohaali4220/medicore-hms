import { useState } from 'react';
import { PatientRepository } from '../../repositories/index.js';

/**
 * WalkInQueue — FR-F2.
 *
 * Register a walk-in patient and issue a queue token. Token is simply the
 * next number in the day's queue, visible on the top-right card.
 *
 * Owner: Roha Ali.
 */
export default function WalkInQueue() {
  const [tokens, setTokens] = useState(() => loadTokens());
  const [form, setForm] = useState({ name: '', contact: '', emergency: '' });

  function register(e) {
    e.preventDefault();
    const patient = PatientRepository.save({
      id: `u_pat_${Date.now().toString(36)}`,
      name: form.name.trim(),
      contact: form.contact.trim(),
      emergency: form.emergency.trim(),
      walkIn: true,
    });
    const token = { number: tokens.length + 1, patientId: patient.id, patientName: patient.name, issuedAt: new Date().toISOString() };
    const next = [...tokens, token];
    setTokens(next);
    saveTokens(next);
    setForm({ name: '', contact: '', emergency: '' });
  }

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Walk-In Queue</h1>
        <div className="bg-brand-50 border border-brand-200 rounded-xl p-3 text-center">
          <div className="text-xs text-brand-700 uppercase font-semibold">Next token</div>
          <div className="text-3xl font-bold text-brand-700">{tokens.length + 1}</div>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-5 mb-8 max-w-xl">
        <h2 className="font-semibold text-slate-800 mb-3">Register a walk-in patient</h2>
        <form onSubmit={register} className="grid grid-cols-1 gap-3">
          <input placeholder="Full name"    className="px-3 py-2 border border-slate-300 rounded"
            value={form.name}      onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Contact"      className="px-3 py-2 border border-slate-300 rounded"
            value={form.contact}   onChange={(e) => setForm({ ...form, contact: e.target.value })} />
          <input placeholder="Emergency contact" className="px-3 py-2 border border-slate-300 rounded"
            value={form.emergency} onChange={(e) => setForm({ ...form, emergency: e.target.value })} />
          <div>
            <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700">
              Register &amp; issue token
            </button>
          </div>
        </form>
      </section>

      <h2 className="font-semibold text-slate-800 mb-3">Today's tokens</h2>
      {tokens.length === 0 && <p className="text-slate-500">No tokens issued yet.</p>}
      <div className="space-y-2">
        {tokens.slice().reverse().map((t) => (
          <div key={t.number} className="bg-white border border-slate-200 rounded-lg p-3 flex justify-between">
            <div>
              <div className="font-mono text-brand-700 font-bold text-lg">T-{t.number.toString().padStart(3, '0')}</div>
              <div className="text-sm text-slate-700">{t.patientName}</div>
            </div>
            <div className="text-xs text-slate-500">{new Date(t.issuedAt).toLocaleTimeString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const TOKENS_KEY = 'medicore.frontdesk_tokens';
function loadTokens() {
  try { const raw = localStorage.getItem(TOKENS_KEY); return raw ? JSON.parse(raw) : []; }
  catch { return []; }
}
function saveTokens(xs) {
  try { localStorage.setItem(TOKENS_KEY, JSON.stringify(xs)); } catch { /* */ }
}
