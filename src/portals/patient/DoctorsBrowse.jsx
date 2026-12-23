import { useState } from 'react';
import doctorsSeed from '../../data/doctors.json';
import departmentsSeed from '../../data/departments.json';

/** Browse Doctors — FR-P2. Owner: Abdullah Safdar. */
export default function DoctorsBrowse() {
  const [query, setQuery] = useState('');
  const [specialization, setSpecialization] = useState('');

  const specs = Array.from(new Set(doctorsSeed.map((d) => d.specialization)));
  const filtered = doctorsSeed.filter((d) =>
    (!query.trim() || d.name.toLowerCase().includes(query.toLowerCase())) &&
    (!specialization || d.specialization === specialization)
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Find a Doctor</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        <input placeholder="Search by name" className="px-3 py-2 border border-slate-300 rounded"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="px-3 py-2 border border-slate-300 rounded"
          value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
          <option value="">All specializations</option>
          {specs.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((d) => {
          const dept = departmentsSeed.find((x) => x.id === d.departmentId);
          const slots = Object.entries(d.hours ?? {});
          return (
            <div key={d.id} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="font-semibold text-slate-800">{d.name}</div>
              <div className="text-sm text-brand-700">{d.specialization}</div>
              <div className="text-sm text-slate-500">
                {dept?.name ?? '—'} · Fee Rs {d.fee}
              </div>
              {slots.length > 0 && (
                <div className="mt-2 text-xs text-slate-600">
                  <b>Available:</b>{' '}
                  {slots.map(([day, hrs]) => `${day} ${hrs}`).join(', ')}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
