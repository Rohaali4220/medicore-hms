import { useMemo, useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import { EventBus, Topics } from '../../services/EventBus.js';
import { AppointmentLifecycle } from '../../patterns/state/lifecycles.js';
import appointmentsSeed from '../../data/appointments.json';
import patientsSeed from '../../data/patients.json';

/**
 * SchedulePage — FR-D2.
 *
 * Shows today's and upcoming appointments for the signed-in doctor, grouped
 * by day. Each row offers the ACTIONS that are legal for that appointment's
 * current state (via AppointmentLifecycle) — complete, cancel, mark no-show.
 * Each action goes through the state machine and emits an event so the
 * patient portal updates live.
 *
 * Owner: Abdul Raffay.
 */
export default function SchedulePage() {
  const doctor = SessionManager.getUser();
  const [appts, setAppts] = useState(() =>
    appointmentsSeed.filter((a) => a.doctorId === doctor?.id)
  );

  const grouped = useMemo(() => {
    const map = new Map();
    for (const a of appts) {
      if (!map.has(a.date)) map.set(a.date, []);
      map.get(a.date).push(a);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [appts]);

  function patientName(id) {
    return patientsSeed.find((p) => p.id === id)?.name ?? id;
  }

  function doAction(appt, action) {
    try {
      const next = AppointmentLifecycle.transition(appt.status, action);
      const updated = { ...appt, status: next };
      setAppts((xs) => xs.map((a) => (a.id === appt.id ? updated : a)));
      if (action === 'cancel') EventBus.emit(Topics.APPOINTMENT_CANCELLED, updated);
      else                     EventBus.emit(Topics.APPOINTMENT_UPDATED,  updated);
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Schedule</h1>
      {grouped.length === 0 && (
        <p className="text-slate-500">No appointments yet.</p>
      )}
      {grouped.map(([date, rows]) => (
        <section key={date} className="mb-8">
          <h2 className="text-lg font-semibold text-slate-700 mb-3">{date}</h2>
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            {rows.map((a) => {
              const legal = AppointmentLifecycle.nextStates(a.status);
              return (
                <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-medium text-slate-800">{a.time} — {patientName(a.patientId)}</div>
                    <div className="text-sm text-slate-500">{a.notes ?? ''}</div>
                    <div className="text-xs mt-1">
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700">{a.status}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {legal.includes('confirm')      && <ActionButton onClick={() => doAction(a, 'confirm')}>Confirm</ActionButton>}
                    {legal.includes('complete')     && <ActionButton onClick={() => doAction(a, 'complete')}>Complete</ActionButton>}
                    {legal.includes('cancel')       && <ActionButton onClick={() => doAction(a, 'cancel')} tone="danger">Cancel</ActionButton>}
                    {legal.includes('mark_no_show') && <ActionButton onClick={() => doAction(a, 'mark_no_show')}>No-show</ActionButton>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function ActionButton({ children, onClick, tone = 'default' }) {
  const cls = tone === 'danger'
    ? 'px-3 py-1.5 text-sm bg-red-50 text-red-700 border border-red-200 rounded hover:bg-red-100'
    : 'px-3 py-1.5 text-sm bg-brand-50 text-brand-700 border border-brand-200 rounded hover:bg-brand-100';
  return <button onClick={onClick} className={cls}>{children}</button>;
}
