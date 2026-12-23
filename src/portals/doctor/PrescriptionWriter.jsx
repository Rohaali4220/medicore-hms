import { useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import { EventBus, Topics } from '../../services/EventBus.js';
import patientsSeed from '../../data/patients.json';

/**
 * PrescriptionWriter — FR-D5.
 *
 * Doctor writes a prescription (medicines, dosage, duration, notes), then
 * emits `prescription.issued`. The Pharmacy portal (Bhatti) is subscribed to
 * that event via NotificationService and picks up the new item in its queue.
 *
 * Owner: Abdul Raffay.
 */
export default function PrescriptionWriter() {
  const doctor = SessionManager.getUser();
  const [patientId, setPatientId] = useState(patientsSeed[0]?.id ?? '');
  const [items, setItems] = useState([{ name: '', dosage: '', duration: '', notes: '' }]);
  const [issued, setIssued] = useState(null);

  function updateItem(i, field, value) {
    setItems((xs) => xs.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  }

  function addItem() {
    setItems((xs) => [...xs, { name: '', dosage: '', duration: '', notes: '' }]);
  }

  function removeItem(i) {
    setItems((xs) => xs.filter((_, idx) => idx !== i));
  }

  function onIssue(e) {
    e.preventDefault();
    const filled = items.filter((i) => i.name.trim());
    if (!filled.length) { alert('Add at least one medicine.'); return; }
    const rx = {
      id: `rx_${Date.now().toString(36)}`,
      patientId,
      doctorId: doctor?.id,
      items: filled,
      status: 'Issued',
      issuedAt: new Date().toISOString(),
    };
    EventBus.emit(Topics.PRESCRIPTION_ISSUED, rx);
    setIssued(rx);
  }

  if (issued) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Prescription Issued</h1>
        <p className="text-slate-600 mb-6">
          Prescription <code>{issued.id}</code> is now in the pharmacy queue.
          The patient has been notified.
        </p>
        <button onClick={() => { setIssued(null); setItems([{ name: '', dosage: '', duration: '', notes: '' }]); }}
          className="px-4 py-2 bg-brand-600 text-white rounded">Write another</button>
      </div>
    );
  }

  return (
    <form onSubmit={onIssue} className="max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">New Prescription</h1>

      <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
      <select className="w-full mb-6 px-3 py-2 border border-slate-300 rounded-md"
        value={patientId} onChange={(e) => setPatientId(e.target.value)}>
        {patientsSeed.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      {items.map((it, i) => (
        <div key={i} className="mb-4 p-4 bg-white border border-slate-200 rounded-lg">
          <div className="flex justify-between mb-2">
            <div className="text-sm font-semibold text-slate-700">Medicine {i + 1}</div>
            {items.length > 1 && (
              <button type="button" onClick={() => removeItem(i)} className="text-sm text-red-600">Remove</button>
            )}
          </div>
          <input placeholder="Name (e.g. Amoxicillin 500 mg)" className="w-full mb-2 px-3 py-2 border border-slate-300 rounded"
            value={it.name}     onChange={(e) => updateItem(i, 'name',     e.target.value)} />
          <input placeholder="Dosage (e.g. 1 tab x 3/day)"   className="w-full mb-2 px-3 py-2 border border-slate-300 rounded"
            value={it.dosage}   onChange={(e) => updateItem(i, 'dosage',   e.target.value)} />
          <input placeholder="Duration (e.g. 7 days)"        className="w-full mb-2 px-3 py-2 border border-slate-300 rounded"
            value={it.duration} onChange={(e) => updateItem(i, 'duration', e.target.value)} />
          <input placeholder="Notes"                          className="w-full px-3 py-2 border border-slate-300 rounded"
            value={it.notes}    onChange={(e) => updateItem(i, 'notes',    e.target.value)} />
        </div>
      ))}

      <button type="button" onClick={addItem} className="mb-6 text-sm text-brand-600 hover:underline">
        + Add another medicine
      </button>

      <div>
        <button type="submit" className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-md hover:bg-brand-700">
          Issue prescription
        </button>
      </div>
    </form>
  );
}
