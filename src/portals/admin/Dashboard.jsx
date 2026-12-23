import doctors from '../../data/doctors.json';
import patients from '../../data/patients.json';
import appointments from '../../data/appointments.json';
import beds from '../../data/beds.json';
import bills from '../../data/bills.json';
import DemoClockControl from './DemoClockControl.jsx';

/**
 * Admin Dashboard — FR-A7.
 *
 * Shows: doctors, patients, today's appointments, bed occupancy, revenue.
 * Right now it reads from seed data; later it will go through the Repository
 * layer (Safdar) and update live via the Event Bus (Raffay).
 *
 * Owner: Roha Ali.
 */
export default function AdminDashboard() {
  const today = new Date().toISOString().slice(0, 10);
  const todaysAppts = appointments.filter((a) => a.date === today).length;
  const occupied = beds.filter((b) => b.status === 'Occupied').length;
  const occupancyPct = beds.length ? Math.round((occupied / beds.length) * 100) : 0;
  const revenue = bills
    .filter((b) => b.status === 'Paid')
    .reduce((sum, b) => sum + (b.total || 0), 0);

  const cards = [
    { label: 'Doctors',             value: doctors.length },
    { label: 'Patients',            value: patients.length },
    { label: "Today's Appointments", value: todaysAppts },
    { label: 'Bed Occupancy',       value: `${occupancyPct}%` },
    { label: 'Revenue (paid)',      value: `Rs ${revenue.toLocaleString()}` },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm"
          >
            <div className="text-xs text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-brand-700 mt-2">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <DemoClockControl />
      </div>

      <p className="mt-6 text-sm text-slate-500">
        Other admin screens will plug in under <code>/admin/*</code> as they are built.
      </p>
    </div>
  );
}
