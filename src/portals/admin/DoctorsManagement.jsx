import { useState } from 'react';
import doctorsSeed from '../../data/doctors.json';
import departmentsSeed from '../../data/departments.json';

/** Doctors Management — FR-A2. Owner: Roha Ali. */
const KEY = 'medicore.doctors';

export default function DoctorsManagement() {
  const [doctors, setDoctors] = useState(() => {
    try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : [...doctorsSeed]; }
    catch { return [...doctorsSeed]; }
  });
  const [draft, setDraft] = useState(blank());

  function persist(xs) {
    try { localStorage.setItem(KEY, JSON.stringify(xs)); } catch { /* */ }
  }

  function save(e) {
    e.preventDefault();
    const list = doctors.find((d) => d.id === draft.id)
      ? doctors.map((d) => (d.id === draft.id ? draft : d))
      : [...doctors, { ...draft, id: `u_doc_${Date.now().toString(36)}` }];
    setDoctors(list); persist(list); setDraft(blank());
  }

  function remove(id) {
    const list = doctors.filter((d) => d.id !== id);
    setDoctors(list); persist(list);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Doctors</h1>

      <section className="bg-white border border-slate-200 rounded-xl p-5 mb-8 max-w-2xl">
        <h2 className="font-semibold text-slate-800 mb-3">
          {draft.id ? 'Edit doctor' : 'Add a doctor'}
        </h2>
        <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input placeholder="Name" className="px-3 py-2 border border-slate-300 rounded"
            value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required />
          <input placeholder="Specialization" className="px-3 py-2 border border-slate-300 rounded"
            value={draft.specialization} onChange={(e) => setDraft({ ...draft, specialization: e.target.value })} required />
          <input placeholder="Contact" className="px-3 py-2 border border-slate-300 rounded"
            value={draft.contact} onChange={(e) => setDraft({ ...draft, contact: e.target.value })} />
          <input placeholder="Consultation Fee" type="number" className="px-3 py-2 border border-slate-300 rounded"
            value={draft.fee} onChange={(e) => setDraft({ ...draft, fee: parseInt(e.target.value) || 0 })} required />
          <select className="px-3 py-2 border border-slate-300 rounded md:col-span-2"
            value={draft.departmentId} onChange={(e) => setDraft({ ...draft, departmentId: e.target.value })}>
            <option value="">— Assign to department —</option>
            {departmentsSeed.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <div className="md:col-span-2 flex gap-2">
            <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded">
              {draft.id ? 'Save' : 'Add'}
            </button>
            {draft.id && (
              <button type="button" onClick={() => setDraft(blank())} className="px-4 py-2 border border-slate-300 rounded">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <div className="space-y-2">
        {doctors.map((d) => (
          <div key={d.id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between">
            <div>
              <div className="font-medium text-slate-800">{d.name}</div>
              <div className="text-sm text-slate-500">
                {d.specialization} · Rs {d.fee ?? 0}
                {d.departmentId && ` · ${departmentsSeed.find((x) => x.id === d.departmentId)?.name ?? d.departmentId}`}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setDraft(d)} className="text-sm text-brand-600 hover:underline">Edit</button>
              <button onClick={() => remove(d.id)} className="text-sm text-red-600 hover:underline">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function blank() { return { id: '', name: '', specialization: '', contact: '', fee: 0, departmentId: '' }; }
