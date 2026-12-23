import { useState } from 'react';
import { EventBus, Topics } from '../../services/EventBus.js';
import { PatientRepository } from '../../repositories/index.js';
import { runDischargeChain } from '../../patterns/chain/DischargeChecks.js';
import { AdmissionLifecycle } from '../../patterns/state/lifecycles.js';

/**
 * DischargeFlow — FR-F4.
 *
 * Satisfies the business rule: "A patient cannot be discharged until
 * laboratory, pharmacy and billing have cleared."
 *
 * Owner: Roha Ali.
 */
export default function DischargeFlow() {
  const [patientId, setPatientId] = useState(PatientRepository.all()[0]?.id ?? '');
  const [attempt, setAttempt] = useState(null);

  function tryDischarge() {
    const result = runDischargeChain(patientId);
    if (!result.ok) { setAttempt({ ok: false, result }); return; }

    // Move the most-recent admission through Cleared → Discharged.
    const admissions = loadAdmissions();
    const active = admissions.find(
      (a) => a.patientId === patientId && a.status !== 'Discharged'
    );
    if (active) {
      if (active.status !== 'Cleared') {
        active.status = AdmissionLifecycle.transition(active.status, 'clear');
      }
      active.status = AdmissionLifecycle.transition(active.status, 'discharge');
      active.dischargedAt = new Date().toISOString();
      saveAdmissions(admissions);
      EventBus.emit(Topics.PATIENT_DISCHARGED, active);
    }
    setAttempt({ ok: true, admission: active });
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Discharge</h1>
      <p className="text-slate-600 mb-6">
        The Chain of Responsibility runs Lab → Pharmacy → Billing clearance
        in order and refuses on the first pending one.
      </p>

      <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
      <select className="w-full mb-6 px-3 py-2 border border-slate-300 rounded"
        value={patientId} onChange={(e) => { setPatientId(e.target.value); setAttempt(null); }}>
        {PatientRepository.all().map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      <button onClick={tryDischarge}
        className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-md hover:bg-brand-700">
        Attempt discharge
      </button>

      {attempt && (
        attempt.ok ? (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded text-green-800">
            ✓ Discharged.
            {attempt.admission && <> Admission <code>{attempt.admission.id}</code> closed.</>}
          </div>
        ) : (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded text-red-800">
            ✗ Refused by <b>{attempt.result.code}</b>: {attempt.result.reason}
          </div>
        )
      )}
    </div>
  );
}

const KEY = 'medicore.admissions';
function loadAdmissions() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : []; }
  catch { return []; }
}
function saveAdmissions(xs) {
  try { localStorage.setItem(KEY, JSON.stringify(xs)); } catch { /* */ }
}
