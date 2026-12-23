import { useState } from 'react';
import departmentsSeed from '../../data/departments.json';
import wardsSeed from '../../data/wards.json';
import bedsSeed from '../../data/beds.json';
import { EventBus, Topics } from '../../services/EventBus.js';
import { BedLifecycle } from '../../patterns/state/lifecycles.js';

/** Departments & Wards — FR-A3. Owner: Roha Ali. */
const DEPT_KEY = 'medicore.departments';
const WARD_KEY = 'medicore.wards';
const BED_KEY  = 'medicore.beds';

function load(key, seed) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : [...seed]; }
  catch { return [...seed]; }
}
function save(key, xs) { try { localStorage.setItem(key, JSON.stringify(xs)); } catch { /* */ } }

export default function DepartmentsWards() {
  const [departments, setDepartments] = useState(() => load(DEPT_KEY, departmentsSeed));
  const [wards, setWards] = useState(() => load(WARD_KEY, wardsSeed));
  const [beds, setBeds] = useState(() => load(BED_KEY, bedsSeed));
  const [newDept, setNewDept] = useState('');

  function addDept() {
    if (!newDept.trim()) return;
    const list = [...departments, { id: `dept_${Date.now().toString(36)}`, name: newDept.trim() }];
    setDepartments(list); save(DEPT_KEY, list); setNewDept('');
  }

  function cycleBed(bed) {
    const action = bed.status === 'Available' ? 'mark_maintenance'
                 : bed.status === 'UnderMaintenance' ? 'restore'
                 : null;
    if (!action) return;
    try {
      const nextStatus = BedLifecycle.transition(bed.status, action);
      const updated = { ...bed, status: nextStatus };
      const list = beds.map((b) => (b.id === bed.id ? updated : b));
      setBeds(list); save(BED_KEY, list);
      EventBus.emit(Topics.BED_STATUS_CHANGED, updated);
    } catch (err) { alert(err.message); }
  }

  const bedTone = (s) => s === 'Available' ? 'bg-green-50 text-green-700 border-green-200'
                      : s === 'Occupied'    ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Departments & Wards</h1>

      <section className="mb-8">
        <h2 className="font-semibold text-slate-800 mb-3">Departments</h2>
        <div className="flex gap-2 mb-4 max-w-md">
          <input placeholder="New department name" className="px-3 py-2 border border-slate-300 rounded flex-1"
            value={newDept} onChange={(e) => setNewDept(e.target.value)} />
          <button onClick={addDept} className="px-4 py-2 bg-brand-600 text-white rounded">Add</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {departments.map((d) => (
            <span key={d.id} className="px-3 py-1 bg-brand-50 text-brand-700 border border-brand-200 rounded-full text-sm">
              {d.name}
            </span>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-semibold text-slate-800 mb-3">Wards & Beds</h2>
        {wards.map((w) => {
          const dept = departments.find((d) => d.id === w.departmentId);
          const wardBeds = beds.filter((b) => b.wardId === w.id);
          return (
            <div key={w.id} className="bg-white border border-slate-200 rounded-xl p-4 mb-3">
              <div className="flex justify-between mb-3">
                <div className="font-medium">{w.name}</div>
                <div className="text-sm text-slate-500">{dept?.name}</div>
              </div>
              <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                {wardBeds.map((b) => (
                  <button key={b.id} onClick={() => cycleBed(b)}
                    className={`px-2 py-2 border rounded text-xs ${bedTone(b.status)}`}
                    title="Click to toggle between Available / Under Maintenance">
                    <div className="font-semibold">#{b.number}</div>
                    <div className="opacity-80">{b.status}</div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
