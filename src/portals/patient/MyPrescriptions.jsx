import { PrescriptionRepository } from '../../repositories/index.js';
import { SessionManager } from '../../services/SessionManager.js';
import doctorsSeed from '../../data/doctors.json';

/** My Prescriptions — FR-P5. Owner: Abdullah Safdar. */
export default function MyPrescriptions() {
  const patient = SessionManager.getUser();
  const list = PrescriptionRepository.where((r) => r.patientId === patient?.id).slice().reverse();

  const tone = (s) => s === 'Dispensed'      ? 'bg-green-50 border-green-200 text-green-800'
                   : s === 'PartlyDispensed' ? 'bg-amber-50 border-amber-200 text-amber-800'
                   : s === 'Cancelled'       ? 'bg-slate-100 border-slate-200 text-slate-600'
                   : 'bg-blue-50 border-blue-200 text-blue-800';

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Prescriptions</h1>
      {list.length === 0 && <p className="text-slate-500">No prescriptions yet.</p>}
      <div className="space-y-3">
        {list.map((r) => {
          const doc = doctorsSeed.find((d) => d.id === r.doctorId);
          return (
            <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-slate-500">Prescription {r.id}</div>
                  <div className="font-medium text-slate-800">By {doc?.name ?? r.doctorId}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    Issued: {r.issuedAt?.slice(0, 10) ?? '—'}
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs border ${tone(r.status)}`}>{r.status}</span>
              </div>
              <ul className="mt-3 text-sm text-slate-700 list-disc pl-5">
                {r.items.map((it, i) => (
                  <li key={i}>
                    <b>{it.name}</b> · {it.dosage} · {it.duration}
                    {it.notes && <span className="text-slate-500"> — {it.notes}</span>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
