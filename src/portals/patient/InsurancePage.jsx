import { useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import { InsuranceRepository } from '../../repositories/index.js';

/**
 * InsurancePage — FR-P9.
 *
 * View insurance details and the status of any claims. Submitting a claim
 * writes through the Repository so Admin and Front Desk see it too.
 *
 * Owner: Abdullah Safdar.
 */
export default function InsurancePage() {
  const patient = SessionManager.getUser();
  const [claims, setClaims] = useState(() =>
    InsuranceRepository.where((c) => c.patientId === patient?.id)
  );
  const [form, setForm] = useState({ billId: '', provider: '', policyNumber: '', amount: '' });

  function onSubmit(e) {
    e.preventDefault();
    const claim = {
      id: `claim_${Date.now().toString(36)}`,
      patientId: patient?.id,
      billId: form.billId.trim(),
      provider: form.provider.trim(),
      policyNumber: form.policyNumber.trim(),
      amount: parseFloat(form.amount) || 0,
      status: 'Submitted',
      submittedAt: new Date().toISOString(),
    };
    InsuranceRepository.save(claim);
    setClaims([...claims, claim]);
    setForm({ billId: '', provider: '', policyNumber: '', amount: '' });
  }

  const tone = {
    Submitted:      'bg-blue-50 border-blue-200 text-blue-800',
    Approved:       'bg-green-50 border-green-200 text-green-800',
    'Partly Approved': 'bg-amber-50 border-amber-200 text-amber-800',
    Rejected:       'bg-red-50 border-red-200 text-red-800',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Insurance</h1>

      <section className="bg-white rounded-xl border border-slate-200 p-5 mb-8">
        <h2 className="font-semibold text-slate-800 mb-3">Submit a new claim</h2>
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input placeholder="Bill ID"        className="px-3 py-2 border border-slate-300 rounded"
            value={form.billId}       onChange={(e) => setForm({ ...form, billId: e.target.value })} required />
          <input placeholder="Provider"       className="px-3 py-2 border border-slate-300 rounded"
            value={form.provider}     onChange={(e) => setForm({ ...form, provider: e.target.value })} required />
          <input placeholder="Policy number"  className="px-3 py-2 border border-slate-300 rounded"
            value={form.policyNumber} onChange={(e) => setForm({ ...form, policyNumber: e.target.value })} required />
          <input placeholder="Amount (Rs)" type="number" className="px-3 py-2 border border-slate-300 rounded"
            value={form.amount}       onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <div className="md:col-span-2">
            <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700">
              Submit claim
            </button>
          </div>
        </form>
      </section>

      <h2 className="font-semibold text-slate-800 mb-3">Your claims</h2>
      {claims.length === 0 && <p className="text-slate-500">You have no claims yet.</p>}
      <div className="space-y-3">
        {claims.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 flex justify-between">
            <div>
              <div className="text-sm text-slate-500">Claim {c.id}</div>
              <div className="text-sm text-slate-700">
                {c.provider} · Policy {c.policyNumber} · Bill {c.billId}
              </div>
              <div className="text-sm text-slate-900 mt-1">Rs {c.amount.toLocaleString()}</div>
            </div>
            <span className={`self-start px-2 py-0.5 text-xs rounded border ${tone[c.status] ?? tone.Submitted}`}>
              {c.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
