import { useState } from 'react';
import { InsuranceRepository, PatientRepository } from '../../repositories/index.js';

/**
 * InsuranceProcessing — FR-F5.
 *
 * Shows every claim with its status and lets the front desk record a decision
 * (Approved / Partly Approved / Rejected) along with the patient co-pay.
 *
 * Owner: Roha Ali.
 */
export default function InsuranceProcessing() {
  const [claims, setClaims] = useState(() => InsuranceRepository.all().slice().reverse());

  function patientName(id) {
    return PatientRepository.byId(id)?.name ?? id;
  }

  function decide(claim, status) {
    const copay = status === 'Rejected' ? claim.amount
                 : status === 'Partly Approved' ? Math.round(claim.amount * 0.3)
                 : 0;
    const updated = { ...claim, status, copay, decidedAt: new Date().toISOString() };
    InsuranceRepository.save(updated);
    setClaims((xs) => xs.map((c) => (c.id === claim.id ? updated : c)));
  }

  const tone = {
    Submitted:        'bg-blue-50 border-blue-200 text-blue-800',
    Approved:         'bg-green-50 border-green-200 text-green-800',
    'Partly Approved':'bg-amber-50 border-amber-200 text-amber-800',
    Rejected:         'bg-red-50 border-red-200 text-red-800',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Insurance Claims</h1>
      {claims.length === 0 && <p className="text-slate-500">No claims submitted yet.</p>}
      <div className="space-y-3">
        {claims.map((c) => (
          <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm text-slate-500">Claim {c.id}</div>
                <div className="text-sm text-slate-700">
                  {c.provider} · Policy {c.policyNumber} · Bill {c.billId}
                </div>
                <div className="text-sm text-slate-900 mt-1">
                  Patient: <b>{patientName(c.patientId)}</b> · Amount: Rs {c.amount.toLocaleString()}
                </div>
                {c.copay != null && (
                  <div className="text-xs text-slate-600 mt-1">Patient co-pay: Rs {c.copay.toLocaleString()}</div>
                )}
              </div>
              <span className={`self-start px-2 py-0.5 text-xs rounded border ${tone[c.status] ?? tone.Submitted}`}>
                {c.status}
              </span>
            </div>

            {c.status === 'Submitted' && (
              <div className="mt-3 flex gap-2">
                <button onClick={() => decide(c, 'Approved')}
                  className="px-3 py-1.5 text-sm bg-green-50 text-green-700 border border-green-200 rounded hover:bg-green-100">
                  Approve
                </button>
                <button onClick={() => decide(c, 'Partly Approved')}
                  className="px-3 py-1.5 text-sm bg-amber-50 text-amber-700 border border-amber-200 rounded hover:bg-amber-100">
                  Partly approve (30% co-pay)
                </button>
                <button onClick={() => decide(c, 'Rejected')}
                  className="px-3 py-1.5 text-sm bg-red-50 text-red-700 border border-red-200 rounded hover:bg-red-100">
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
