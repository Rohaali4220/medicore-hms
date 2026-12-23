import { useState } from 'react';
import { AppointmentRepository } from '../../repositories/index.js';
import { AppointmentLifecycle } from '../../patterns/state/lifecycles.js';
import { EventBus, Topics } from '../../services/EventBus.js';
import { SessionManager } from '../../services/SessionManager.js';
import doctorsSeed from '../../data/doctors.json';

/** My Appointments — FR-P4. Owner: Abdullah Safdar. */
export default function MyAppointments() {
  const patient = SessionManager.getUser();
  const [appts, setAppts] = useState(() =>
    AppointmentRepository.where((a) => a.patientId === patient?.id)
  );

  function cancel(a) {
    try {
      const next = AppointmentLifecycle.transition(a.status, 'cancel');
      const updated = { ...a, status: next };
      AppointmentRepository.save(updated);
      EventBus.emit(Topics.APPOINTMENT_CANCELLED, updated);
      setAppts((xs) => xs.map((x) => (x.id === a.id ? updated : x)));
    } catch (err) { alert(err.message); }
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = appts.filter((a) => a.date >= today && a.status !== 'Cancelled');
  const past     = appts.filter((a) => a.date <  today || a.status === 'Cancelled');

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Appointments</h1>

      <Section title="Upcoming">
        {upcoming.length === 0 && <Empty>No upcoming appointments.</Empty>}
        {upcoming.map((a) => {
          const doc = doctorsSeed.find((d) => d.id === a.doctorId);
          const canCancel = AppointmentLifecycle.nextStates(a.status).includes('cancel');
          return (
            <Card key={a.id}>
              <div>
                <div className="font-medium">{a.date} {a.time}</div>
                <div className="text-sm text-slate-500">{doc?.name ?? a.doctorId}</div>
                <Badge>{a.status}</Badge>
              </div>
              {canCancel && (
                <button onClick={() => cancel(a)}
                  className="px-3 py-1.5 text-sm bg-red-50 text-red-700 border border-red-200 rounded">
                  Cancel
                </button>
              )}
            </Card>
          );
        })}
      </Section>

      <Section title="Past">
        {past.length === 0 && <Empty>No past appointments.</Empty>}
        {past.map((a) => {
          const doc = doctorsSeed.find((d) => d.id === a.doctorId);
          return (
            <Card key={a.id}>
              <div>
                <div className="font-medium text-slate-700">{a.date} {a.time}</div>
                <div className="text-sm text-slate-500">{doc?.name ?? a.doctorId}</div>
                <Badge>{a.status}</Badge>
              </div>
            </Card>
          );
        })}
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold text-slate-800 mb-3">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
function Card({ children }) {
  return <div className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between items-center">{children}</div>;
}
function Badge({ children }) {
  return <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">{children}</span>;
}
function Empty({ children }) { return <p className="text-slate-500 text-sm">{children}</p>; }
