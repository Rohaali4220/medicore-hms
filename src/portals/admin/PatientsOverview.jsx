import { useState } from 'react';
import { PatientRepository } from '../../repositories/index.js';
import { createMedicalRecordProxy } from '../../patterns/proxy/MedicalRecordProxy.js';
import { AppointmentRepository, PrescriptionRepository, LabTestRepository } from '../../repositories/index.js';

/**
 * Patients Overview — FR-A4.
 *
 * Lists every patient with search; opens their medical history. Opening the
 * history routes through MedicalRecordProxy (Roha's Proxy pattern), which
 * writes the view to the Audit Log — satisfying "every record view is written
 * to the audit log."
 *
 * Owner: Roha Ali.
 */
export default function PatientsOverview() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(null);

  // Wrap a tiny real service in the Proxy so any admin peek is audited.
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
    try {
      const record = proxy.read(id);
      setOpen(record);
    } catch (err) { alert(err.message); }
  }

  const patients = PatientRepository.all()
    .filter((p) => !query.trim() || p.name?.toLowerCase().includes(query.toLowerCase()) || p.id.includes(query));

  if (open) {
    return <History record={open} onClose={() => setOpen(null)} />;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Patients</h1>
      <input placeholder="Search by name or ID" className="px-3 py-2 border border-slate-300 rounded w-full max-w-md mb-6"
        value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="space-y-2">
        {patients.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between">
            <div>
              <div className="font-medium text-slate-800">{p.name}</div>
              <div className="text-sm text-slate-500">
                {p.contact ?? '—'} · DOB {p.dob ?? '—'}
              </div>
            </div>
            <button onClick={() => viewHistory(p.id)}
              className="px-3 py-1.5 text-sm bg-brand-50 text-brand-700 border border-brand-200 rounded">
              View History (logged)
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
      <h1 className="text-2xl font-bold text-slate-800 mb-1">{patient?.name ?? 'Patient'}</h1>
      <p className="text-sm text-slate-500 mb-6">This view was logged to the Audit Log by the Proxy.</p>

      <Section title="Appointments" empty="No appointments.">
        {appointments.map((a) => (
          <Row key={a.id} left={`${a.date} ${a.time}`} right={a.status} />
        ))}
      </Section>

      <Section title="Prescriptions" empty="No prescriptions.">
        {prescriptions.map((r) => (
          <Row key={r.id} left={r.id} right={r.status} />
        ))}
      </Section>

      <Section title="Lab Tests" empty="No lab tests.">
        {labTests.map((l) => (
          <Row key={l.id} left={l.testName} right={l.status} />
        ))}
      </Section>
    </div>
  );
}

function Section({ title, empty, children }) {
  const arr = Array.isArray(children) ? children : [children];
  return (
    <section className="mb-6">
      <h2 className="font-semibold text-slate-800 mb-2">{title}</h2>
      {arr.length === 0 ? <p className="text-sm text-slate-500">{empty}</p>
        : <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">{arr}</div>}
    </section>
  );
}

function Row({ left, right }) {
  return (
    <div className="p-3 flex justify-between text-sm">
      <span className="text-slate-700">{left}</span>
      <span className="text-slate-500">{right}</span>
    </div>
  );
}
