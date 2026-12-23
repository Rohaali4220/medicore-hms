import { useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import {
  AppointmentRepository, PatientRepository,
  PrescriptionRepository, LabTestRepository,
} from '../../repositories/index.js';
import { createMedicalRecordProxy } from '../../patterns/proxy/MedicalRecordProxy.js';

/**
 * MyPatients — FR-D4.
 *
 * Lists patients the signed-in doctor has consulted; opens the medical
 * history through the MedicalRecordProxy (so every peek is logged).
 *
 * Owner: Abdul Raffay.
 */
export default function MyPatients() {
  const doc = SessionManager.getUser();
  const [open, setOpen] = useState(null);

  const myAppts = AppointmentRepository.where((a) => a.doctorId === doc?.id);
  const patientIds = Array.from(new Set(myAppts.map((a) => a.patientId)));
  const patients = patientIds
    .map((id) => PatientRepository.byId(id))
    .filter(Boolean);

  const realService = {
    read: (id) => ({
      patient: PatientRepository.byId(id),
      appointments: AppointmentRepository.where((a) => a.patientId === id),
      prescriptions: PrescriptionRepository.where((r) => r.patientId === id),
      labTests: LabTestRepository.where((l) => l.patientId === id),
    }),
    write: () => {},
  };
  const proxy = createMedicalRecordProxy(realService);

  function viewHistory(id) {
    try { setOpen(proxy.read(id)); }
    catch (err) { alert(err.message); }
  }

  if (open) return <History record={open} onClose={() => setOpen(null)} />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Patients</h1>
      {patients.length === 0 && <p className="text-slate-500">You have no patients yet.</p>}
      <div className="space-y-2">
        {patients.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between items-center">
            <div>
              <div className="font-medium text-slate-800">{p.name}</div>
              <div className="text-sm text-slate-500">{p.contact ?? '—'} · DOB {p.dob ?? '—'}</div>
            </div>
            <button onClick={() => viewHistory(p.id)}
              className="px-3 py-1.5 text-sm bg-brand-50 text-brand-700 border border-brand-200 rounded">
              Open history
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function History({ record, onClose }) {
  const { patient, appointments, prescriptions, labTests } = record;
  return (
    <div>
      <button onClick={onClose} className="text-sm text-brand-600 hover:underline mb-3">← Back</button>
      <h1 className="text-2xl font-bold text-slate-800">{patient?.name}</h1>
      <p className="text-sm text-slate-500 mb-6">Access logged by MedicalRecordProxy.</p>

      <Section title="Appointments">
        {appointments.map((a) => <Row key={a.id} l={`${a.date} ${a.time}`} r={a.status} />)}
      </Section>
      <Section title="Prescriptions">
        {prescriptions.map((r) => <Row key={r.id} l={r.id} r={r.status} />)}
      </Section>
      <Section title="Lab results">
        {labTests.map((l) => (
          <Row key={l.id}
            l={l.testName}
            r={l.status === 'Reported' ? `${l.value ?? ''}${l.unit ? ' ' + l.unit : ''}` : l.status} />
        ))}
      </Section>
    </div>
  );
}
function Section({ title, children }) {
  const arr = Array.isArray(children) ? children : [children];
  return (
    <section className="mb-6">
      <h2 className="font-semibold text-slate-800 mb-2">{title}</h2>
      {arr.length === 0 ? <p className="text-sm text-slate-500">None.</p>
        : <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">{arr}</div>}
    </section>
  );
}
function Row({ l, r }) {
  return (
    <div className="p-3 flex justify-between text-sm">
      <span className="text-slate-700">{l}</span>
      <span className="text-slate-500">{r}</span>
    </div>
  );
}
