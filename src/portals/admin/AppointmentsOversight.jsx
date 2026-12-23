import { useState } from 'react';
import { AppointmentRepository, PatientRepository } from '../../repositories/index.js';
import { AppointmentLifecycle } from '../../patterns/state/lifecycles.js';
import { EventBus, Topics } from '../../services/EventBus.js';
import doctorsSeed from '../../data/doctors.json';

/** Appointments Oversight — FR-A5. Owner: Roha Ali. */
export default function AppointmentsOversight() {
  const [appts, setAppts] = useState(AppointmentRepository.all().slice().reverse());
  const [filter, setFilter] = useState({ status: '', doctorId: '', date: '' });

  function cancel(a) {
    try {
      const next = AppointmentLifecycle.transition(a.status, 'cancel');
      const updated = { ...a, status: next };
      AppointmentRepository.save(updated);
      EventBus.emit(Topics.APPOINTMENT_CANCELLED, updated);
      setAppts((xs) => xs.map((x) => (x.id === a.id ? updated : x)));
    } catch (err) { alert(err.message); }
  }

  const filtered = appts.filter((a) =>
    (!filter.status   || a.status === filter.status) &&
    (!filter.doctorId || a.doctorId === filter.doctorId) &&
    (!filter.date     || a.date === filter.date)
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Appointments</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        <select className="px-3 py-2 border border-slate-300 rounded"
          value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All statuses</option>
          {['Pending', 'Confirmed', 'Completed', 'Cancelled', 'NoShow'].map((s) =>
            <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="px-3 py-2 border border-slate-300 rounded"
          value={filter.doctorId} onChange={(e) => setFilter({ ...filter, doctorId: e.target.value })}>
          <option value="">All doctors</option>
          {doctorsSeed.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <input type="date" className="px-3 py-2 border border-slate-300 rounded"
          value={filter.date} onChange={(e) => setFilter({ ...filter, date: e.target.value })} />
      </div>

      {filtered.length === 0 && <p className="text-slate-500">No matching appointments.</p>}
      <div className="space-y-2">
        {filtered.map((a) => {
          const doc = doctorsSeed.find((d) => d.id === a.doctorId);
          const pat = PatientRepository.byId(a.patientId);
          const canCancel = AppointmentLifecycle.nextStates(a.status).includes('cancel');
          return (
            <div key={a.id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between items-center">
              <div>
                <div className="font-medium text-slate-800">{a.date} {a.time}</div>
                <div className="text-sm text-slate-500">
                  {pat?.name ?? a.patientId} with {doc?.name ?? a.doctorId}
                </div>
                <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">{a.status}</span>
              </div>
              {canCancel && (
                <button onClick={() => cancel(a)}
                  className="px-3 py-1.5 text-sm bg-red-50 text-red-700 border border-red-200 rounded">
                  Cancel
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
