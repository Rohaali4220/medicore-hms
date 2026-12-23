import { useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import { BillRepository } from '../../repositories/index.js';

/**
 * BillsPage — FR-P7.
 *
 * Shows every bill for the signed-in patient with its itemised breakdown
 * (Decorator lines) and the payer split (Strategy breakdown). "Pay" is a
 * simulated payment that flips status to Paid.
 *
 * Owner: Abdullah Safdar.
 */
export default function BillsPage() {
  const patient = SessionManager.getUser();
  const [bills, setBills] = useState(() =>
    BillRepository.where((b) => b.patientId === patient?.id)
  );

  function onPay(bill) {
    const updated = { ...bill, status: 'Paid', paidAt: new Date().toISOString() };
    BillRepository.save(updated);
    setBills((xs) => xs.map((b) => (b.id === bill.id ? updated : b)));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Bills</h1>
      {bills.length === 0 && <p className="text-slate-500">You have no bills yet.</p>}
      <div className="space-y-4">
        {bills.map((b) => (
          <div key={b.id} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm text-slate-500">Bill {b.id}</div>
                <div className="font-semibold text-slate-800">
                  Total: Rs {Math.round((b.patientShare ?? b.subtotal ?? b.total ?? 0)).toLocaleString()}
                </div>
                <div className="text-xs mt-1">
                  <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700">{b.status}</span>
                  {b.strategy && (
                    <span className="ml-2 inline-block px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                      {b.strategy}
                    </span>
                  )}
                </div>
              </div>
              {b.status !== 'Paid' && (
                <button onClick={() => onPay(b)}
                  className="px-3 py-1.5 bg-brand-600 text-white rounded text-sm hover:bg-brand-700">
                  Pay now (simulated)
                </button>
              )}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Charges</div>
              <ul className="text-sm">
                {(b.lines || b.items || []).map((l, i) => (
                  <li key={i} className="flex justify-between py-0.5">
                    <span className="text-slate-700">{l.label}</span>
                    <span className="text-slate-900">Rs {l.amount.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </div>

            {b.breakdown && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Payer split</div>
                <ul className="text-sm">
                  {b.breakdown.map((l, i) => (
                    <li key={i} className="flex justify-between py-0.5">
                      <span className="text-slate-700">{l.label}</span>
                      <span className="text-slate-900">Rs {l.amount.toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
