import { useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import { AppointmentRepository, LabTestRepository, PatientRepository } from '../../repositories/index.js';
import { EventBus, Topics } from '../../services/EventBus.js';

/**
 * ConsultationNotes — FR-D6.
 *
 * Add notes + diagnosis to a completed appointment, and request lab tests.
 * Saving the lab request emits `lab.order_created` which the Lab portal
 * reacts to via NotificationService.
 *
 * Owner: Abdul Raffay.
 */
export default function ConsultationNotes() {
  const doc = SessionManager.getUser();
  const myAppts = AppointmentRepository.where((a) => a.doctorId === doc?.id)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const [apptId, setApptId] = useState(myAppts[0]?.id ?? '');
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [testName, setTestName] = useState('');
  const [saved, setSaved] = useState(null);

  function saveNotes(e) {
    e.preventDefault();
    const a = AppointmentRepository.byId(apptId);
    if (!a) return;
    const updated = { ...a, notes, diagnosis };
    AppointmentRepository.save(updated);
    setSaved({ kind: 'notes', id: a.id });
    setNotes(''); setDiagnosis('');
  }

  function requestTest() {
    if (!testName.trim()) return;
    const a = AppointmentRepository.byId(apptId);
    if (!a) return;
    const order = {
      id: `lab_${Date.now().toString(36)}`,
      patientId: a.patientId,
      doctorId: doc?.id,
      testName: testName.trim(),
      status: 'Ordered',
      orderedAt: new Date().toISOString(),
    };
    LabTestRepository.save(order);
    EventBus.emit(Topics.LAB_ORDER_CREATED, order);
    setSaved({ kind: 'lab', id: order.id, testName: order.testName });
    setTestName('');
  }

  const a = AppointmentRepository.byId(apptId);
  const pat = a ? PatientRepository.byId(a.patientId) : null;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Consultation Notes</h1>

      <label className="block text-sm font-medium text-slate-700 mb-1">Appointment</label>
      <select className="w-full mb-6 px-3 py-2 border border-slate-300 rounded"
        value={apptId} onChange={(e) => setApptId(e.target.value)}>
        {myAppts.map((x) => {
          const p = PatientRepository.byId(x.patientId);
          return <option key={x.id} value={x.id}>{x.date} {x.time} — {p?.name ?? x.patientId}</option>;
        })}
      </select>

      <form onSubmit={saveNotes} className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <h2 className="font-semibold text-slate-800 mb-3">
          Notes {pat && <span className="text-sm text-slate-500">· {pat.name}</span>}
        </h2>
        <textarea rows={4} placeholder="Consultation notes…"
          className="w-full mb-3 px-3 py-2 border border-slate-300 rounded"
          value={notes} onChange={(e) => setNotes(e.target.value)} required />
        <input placeholder="Diagnosis"
          className="w-full mb-3 px-3 py-2 border border-slate-300 rounded"
          value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
        <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded">
          Save notes
        </button>
      </form>

      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="font-semibold text-slate-800 mb-3">Request a lab test</h2>
        <div className="flex gap-2">
          <input placeholder="e.g. Hemoglobin"
            className="flex-1 px-3 py-2 border border-slate-300 rounded"
            value={testName} onChange={(e) => setTestName(e.target.value)} />
          <button onClick={requestTest} className="px-4 py-2 bg-brand-600 text-white rounded">
            Request
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2">
          The Lab portal is subscribed via NotificationService (Observer) and will see the new order.
        </p>
      </section>

      {saved && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-800">
          {saved.kind === 'notes' && <>Notes saved for appointment <code>{saved.id}</code>.</>}
          {saved.kind === 'lab'   && <>Lab request created: <b>{saved.testName}</b> (<code>{saved.id}</code>).</>}
        </div>
      )}
    </div>
  );
}
