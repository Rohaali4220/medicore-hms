import { useState } from 'react';
import { EventBus, Topics } from '../../services/EventBus.js';
import { LabTestLifecycle } from '../../patterns/state/lifecycles.js';
import labTestsSeed from '../../data/lab_tests.json';
import patientsSeed from '../../data/patients.json';

/**
 * LabQueue — FR-L2, FR-L3, FR-L4.
 *
 * Shows every test order with its current state and the actions legal for
 * that state. Enters results with reference ranges; abnormal values are
 * flagged. Reporting a result emits `lab.result_reported` so the doctor and
 * the patient are notified (FR-L4) — NotificationService handles that.
 *
 * Owner: Abdul Raffay.
 */
export default function LabQueue() {
  const [orders, setOrders] = useState(labTestsSeed);
  const [editing, setEditing] = useState(null); // { orderId, value, unit }

  function patientName(id) {
    return patientsSeed.find((p) => p.id === id)?.name ?? id;
  }

  function advance(order, action, patch = {}) {
    try {
      const next = LabTestLifecycle.transition(order.status, action);
      const updated = { ...order, ...patch, status: next };
      setOrders((xs) => xs.map((o) => (o.id === order.id ? updated : o)));

      if (next === 'Reported') {
        const abnormal = isAbnormal(updated.value, updated.refLow, updated.refHigh);
        EventBus.emit(Topics.LAB_RESULT_REPORTED, {
          id: updated.id, testName: updated.testName,
          patientId: updated.patientId, patientName: patientName(updated.patientId),
          doctorId: updated.doctorId, value: updated.value, unit: updated.unit, abnormal,
        });
      }
      setEditing(null);
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Lab Queue</h1>
      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {orders.map((o) => (
          <div key={o.id} className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800">{o.testName}</div>
                <div className="text-sm text-slate-500">
                  Patient: {patientName(o.patientId)} · Ordered: {o.orderedAt?.slice(0, 10) ?? '—'}
                </div>
                <div className="text-xs mt-1">
                  <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700">{o.status}</span>
                  {o.status === 'Reported' && (
                    <span className={`ml-2 inline-block px-2 py-0.5 rounded ${
                      isAbnormal(o.value, o.refLow, o.refHigh)
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-green-50 text-green-700 border border-green-200'
                    }`}>
                      Result: {o.value}{o.unit ? ` ${o.unit}` : ''}
                      {isAbnormal(o.value, o.refLow, o.refHigh) ? ' (abnormal)' : ''}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                {LabTestLifecycle.can(o.status, 'collect') && (
                  <Btn onClick={() => advance(o, 'collect')}>Mark Collected</Btn>
                )}
                {LabTestLifecycle.can(o.status, 'process') && (
                  <Btn onClick={() => advance(o, 'process')}>Start Processing</Btn>
                )}
                {LabTestLifecycle.can(o.status, 'report') && editing?.orderId !== o.id && (
                  <Btn onClick={() => setEditing({ orderId: o.id, value: '', unit: o.unit ?? '' })}>Enter Result</Btn>
                )}
              </div>
            </div>

            {editing?.orderId === o.id && (
              <div className="mt-3 flex items-end gap-2 bg-slate-50 p-3 rounded">
                <div>
                  <label className="block text-xs text-slate-600">Value</label>
                  <input className="px-2 py-1 border border-slate-300 rounded w-28"
                    value={editing.value} onChange={(e) => setEditing({ ...editing, value: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs text-slate-600">Unit</label>
                  <input className="px-2 py-1 border border-slate-300 rounded w-20"
                    value={editing.unit} onChange={(e) => setEditing({ ...editing, unit: e.target.value })} />
                </div>
                <div className="text-xs text-slate-500">
                  Ref: {o.refLow ?? '—'} – {o.refHigh ?? '—'}
                </div>
                <Btn onClick={() => advance(o, 'report', { value: editing.value, unit: editing.unit })}>
                  Report
                </Btn>
                <button type="button" onClick={() => setEditing(null)} className="text-sm text-slate-500">Cancel</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function isAbnormal(value, low, high) {
  const v = parseFloat(value);
  if (isNaN(v)) return false;
  if (low  != null && v < low)  return true;
  if (high != null && v > high) return true;
  return false;
}

function Btn({ children, onClick }) {
  return (
    <button onClick={onClick}
      className="px-3 py-1.5 text-sm bg-brand-50 text-brand-700 border border-brand-200 rounded hover:bg-brand-100">
      {children}
    </button>
  );
}
