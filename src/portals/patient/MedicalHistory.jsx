import { AppointmentRepository, PrescriptionRepository, LabTestRepository } from '../../repositories/index.js';
import { SessionManager } from '../../services/SessionManager.js';
import doctorsSeed from '../../data/doctors.json';

/** Medical History — FR-P6. Owner: Abdullah Safdar. */
export default function MedicalHistory() {
  const patient = SessionManager.getUser();
  const appointments = AppointmentRepository.where((a) => a.patientId === patient?.id);
  const prescriptions = PrescriptionRepository.where((r) => r.patientId === patient?.id);
  const labTests = LabTestRepository.where((l) => l.patientId === patient?.id);

  const completed = appointments.filter((a) => a.status === 'Completed');

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Medical History</h1>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-800 mb-3">Consultations</h2>
        {completed.length === 0 && <p className="text-slate-500 text-sm">No completed consultations yet.</p>}
        <div className="space-y-2">
          {completed.map((a) => (
            <div key={a.id} className="bg-white border border-slate-200 rounded-xl p-3">
              <div className="font-medium">{a.date} {a.time}</div>
              <div className="text-sm text-slate-500">
                {doctorsSeed.find((d) => d.id === a.doctorId)?.name ?? a.doctorId}
              </div>
              {a.notes && <div className="text-sm text-slate-700 mt-1">{a.notes}</div>}
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-800 mb-3">Lab Results</h2>
        {labTests.length === 0 && <p className="text-slate-500 text-sm">No lab tests yet.</p>}
        <div className="space-y-2">
          {labTests.map((l) => (
            <div key={l.id} className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between">
              <div>
                <div className="font-medium">{l.testName}</div>
                <div className="text-sm text-slate-500">
                  {l.status === 'Reported' ? `Result: ${l.value ?? ''}${l.unit ? ` ${l.unit}` : ''}` : l.status}
                </div>
              </div>
              <span className="text-xs text-slate-500 self-start">{l.orderedAt?.slice(0, 10) ?? ''}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-800 mb-3">Prescriptions</h2>
        {prescriptions.length === 0 && <p className="text-slate-500 text-sm">No prescriptions yet.</p>}
        <div className="space-y-2">
          {prescriptions.map((r) => (
            <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-3">
              <div className="font-medium">By {doctorsSeed.find((d) => d.id === r.doctorId)?.name ?? r.doctorId}</div>
              <div className="text-xs text-slate-500">{r.status} · {r.issuedAt?.slice(0, 10)}</div>
              <ul className="text-sm text-slate-700 mt-1 list-disc pl-5">
                {r.items.map((i, k) => <li key={k}>{i.name} · {i.dosage}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
