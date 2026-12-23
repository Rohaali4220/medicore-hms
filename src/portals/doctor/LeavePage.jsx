import { useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import { AppointmentRepository } from '../../repositories/index.js';
import { EventBus, Topics } from '../../services/EventBus.js';
import { AppointmentLifecycle } from '../../patterns/state/lifecycles.js';

/**
 * LeavePage — FR-D3.
 *
 * Doctor marks leave for a date range. The system proposes rescheduling
 * for affected appointments (here we mark them Cancelled and emit so the
 * patients are notified; a real build would offer slot alternatives).
 *
 * Owner: Abdul Raffay.
 */
const KEY = 'medicore.doctor_leave';

function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : []; }
  catch { return []; }
}
function save(xs) { try { localStorage.setItem(KEY, JSON.stringify(xs)); } catch { /* */ } }

export default function LeavePage() {
  const doc = SessionManager.getUser();
  const [range, setRange] = useState({ from: '', to: '' });
  const [mine, setMine] = useState(() => load().filter((l) => l.doctorId === doc?.id));
  const [affected, setAffected] = useState([]);

  function preview() {
    const hit = AppointmentRepository.where((a) =>
      a.doctorId === doc?.id &&
      a.date >= range.from && a.date <= range.to &&
      a.status !== 'Cancelled' && a.status !== 'Completed'
    );
    setAffected(hit);
  }

  function markLeave(e) {
    e.preventDefault();
    if (!range.from || !range.to) return;

    const leave = {
      id: `lv_${Date.now().toString(36)}`,
      doctorId: doc?.id,
      from: range.from, to: range.to,
      createdAt: new Date().toISOString(),
    };
    const list = [...load(), leave];
    save(list);
    setMine((xs) => [...xs, leave]);

    // Cancel affected appointments; the patient is notified via event bus.
    for (const a of affected) {
      try {
        const next = AppointmentLifecycle.transition(a.status, 'cancel');
        const updated = { ...a, status: next, cancelReason: 'Doctor on leave' };
        AppointmentRepository.save(updated);
        EventBus.emit(Topics.APPOINTMENT_CANCELLED, updated);
      } catch { /* illegal transition — skip */ }
    }
    setAffected([]);
    setRange({ from: '', to: '' });
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Mark Leave</h1>

      <form onSubmit={markLeave} className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">From</label>
            <input type="date" className="w-full px-3 py-2 border border-slate-300 rounded"
              value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">To</label>
            <input type="date" className="w-full px-3 py-2 border border-slate-300 rounded"
              value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} required />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={preview}
            className="px-4 py-2 bg-brand-50 text-brand-700 border border-brand-200 rounded">
            Preview affected appointments
          </button>
          <button type="submit"
            className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700">
            Mark leave &amp; cancel affected
          </button>
        </div>

        {affected.length > 0 && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded text-sm text-amber-900">
            <b>{affected.length} appointment(s)</b> will be cancelled and the patients notified:
            <ul className="mt-1 list-disc pl-5">
              {affected.map((a) => (
                <li key={a.id}>{a.date} {a.time} — patient {a.patientId}</li>
              ))}
            </ul>
          </div>
        )}
      </form>

      <h2 className="font-semibold text-slate-800 mb-3">My leave history</h2>
      {mine.length === 0 && <p className="text-slate-500 text-sm">No leave recorded.</p>}
      <div className="space-y-2">
        {mine.slice().reverse().map((l) => (
          <div key={l.id} className="bg-white border border-slate-200 rounded-xl p-3">
            <div className="font-medium">{l.from} → {l.to}</div>
            <div className="text-xs text-slate-500">Marked {new Date(l.createdAt).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
