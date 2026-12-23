import { useState } from 'react';
import { PatientAdmissionFacade } from '../../patterns/facade/PatientAdmissionFacade.js';
import { PatientRepository } from '../../repositories/index.js';
import departmentsSeed from '../../data/departments.json';

/**
 * AdmissionFlow — FR-F3.
 *
 * ONE call to PatientAdmissionFacade.admit(...) does all four steps
 * (registration + bed allocation + admission record + opening bill). The UI
 * just gathers the inputs and shows the result.
 *
 * Owner: Roha Ali.
 */
export default function AdmissionFlow() {
  const [mode, setMode] = useState('existing'); // 'existing' | 'walkIn'
  const [existingId, setExistingId] = useState(PatientRepository.all()[0]?.id ?? '');
  const [walkIn, setWalkIn]         = useState({ name: '', dob: '', gender: 'M', contact: '', emergency: '' });
  const [departmentId, setDepartmentId] = useState(departmentsSeed[0]?.id ?? '');
  const [strategyName, setStrategyName] = useState('cash');
  const [result, setResult] = useState(null);
  const [error, setError]   = useState(null);

  function onAdmit(e) {
    e.preventDefault();
    setError(null);
    try {
      const out = PatientAdmissionFacade.admit({
        patient: mode === 'existing' ? PatientRepository.byId(existingId) : null,
        walkIn:  mode === 'walkIn' ? walkIn : undefined,
        departmentId,
        billing: { strategyName, strategyContext: {}, roomRatePerNight: 5000 },
      });
      setResult(out);
    } catch (err) {
      setError(err.message);
    }
  }

  if (result) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Patient Admitted ✓</h1>
        <p className="text-slate-600 mb-6">
          Done in one step via the <code>PatientAdmissionFacade</code>.
        </p>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 bg-white border border-slate-200 rounded-xl p-4 max-w-xl">
          <dt className="font-semibold text-slate-700">Patient</dt>
          <dd className="text-slate-900">{result.patient.name}</dd>
          <dt className="font-semibold text-slate-700">Admission ID</dt>
          <dd className="text-slate-900"><code>{result.admission.id}</code></dd>
          <dt className="font-semibold text-slate-700">Bed</dt>
          <dd className="text-slate-900">{result.bed.id} (Ward {result.bed.wardId})</dd>
          <dt className="font-semibold text-slate-700">Opening bill</dt>
          <dd className="text-slate-900">
            <code>{result.bill.id}</code> · Rs {Math.round(result.bill.patientShare).toLocaleString()}
          </dd>
        </dl>
        <button onClick={() => setResult(null)} className="mt-6 px-4 py-2 bg-brand-600 text-white rounded">
          Admit another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onAdmit} className="max-w-xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Admission</h1>

      <div className="mb-4 flex gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="radio" checked={mode === 'existing'} onChange={() => setMode('existing')} />
          Existing patient
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" checked={mode === 'walkIn'}   onChange={() => setMode('walkIn')} />
          Walk-in
        </label>
      </div>

      {mode === 'existing' ? (
        <select className="w-full mb-4 px-3 py-2 border border-slate-300 rounded"
          value={existingId} onChange={(e) => setExistingId(e.target.value)}>
          {PatientRepository.all().map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      ) : (
        <div className="grid grid-cols-1 gap-2 mb-4">
          <input placeholder="Full name" className="px-3 py-2 border border-slate-300 rounded"
            value={walkIn.name} onChange={(e) => setWalkIn({ ...walkIn, name: e.target.value })} required />
          <input placeholder="DOB (YYYY-MM-DD)" className="px-3 py-2 border border-slate-300 rounded"
            value={walkIn.dob} onChange={(e) => setWalkIn({ ...walkIn, dob: e.target.value })} />
          <input placeholder="Contact" className="px-3 py-2 border border-slate-300 rounded"
            value={walkIn.contact} onChange={(e) => setWalkIn({ ...walkIn, contact: e.target.value })} />
          <input placeholder="Emergency contact" className="px-3 py-2 border border-slate-300 rounded"
            value={walkIn.emergency} onChange={(e) => setWalkIn({ ...walkIn, emergency: e.target.value })} />
        </div>
      )}

      <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
      <select className="w-full mb-4 px-3 py-2 border border-slate-300 rounded"
        value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
        {departmentsSeed.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>

      <label className="block text-sm font-medium text-slate-700 mb-1">Billing strategy</label>
      <select className="w-full mb-6 px-3 py-2 border border-slate-300 rounded"
        value={strategyName} onChange={(e) => setStrategyName(e.target.value)}>
        <option value="cash">Cash</option>
        <option value="insurance">Insurance (20% copay, cap Rs 20,000)</option>
        <option value="gov_panel">Government Panel (50% discount)</option>
      </select>

      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
      <button type="submit" className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-md hover:bg-brand-700">
        Admit
      </button>
    </form>
  );
}
