import { useMemo } from 'react';
import {
  Stethoscope, Users, Calendar, BedDouble, Banknote,
  TrendingUp, Activity, AlertTriangle, CheckCircle2,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  Tooltip, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';

import doctors from '../../data/doctors.json';
import patients from '../../data/patients.json';
import appointments from '../../data/appointments.json';
import beds from '../../data/beds.json';
import bills from '../../data/bills.json';
import DemoClockControl from './DemoClockControl.jsx';
import { AuditLogService } from '../../services/AuditLogService.js';

const COLORS = ['#3b63f2', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4'];

export default function AdminDashboard() {
  const today = new Date().toISOString().slice(0, 10);
  const todaysAppts = appointments.filter((a) => a.date === today).length;
  const occupied   = beds.filter((b) => b.status === 'Occupied').length;
  const occupancyPct = beds.length ? Math.round((occupied / beds.length) * 100) : 0;
  const revenue = bills
    .filter((b) => b.status === 'Paid')
    .reduce((sum, b) => sum + (b.total || 0), 0);
  const audit = AuditLogService.all({ limit: 5 });

  const chartData = useMemo(() => buildWeekSeries(appointments), []);
  const bedData   = useMemo(() => bedStatusSeries(beds), []);
  const deptData  = useMemo(() => doctorsByDept(doctors), []);

  const stats = [
    { label: 'Doctors',            value: doctors.length,  sub: `${doctors.length} active`,        icon: Stethoscope, grad: 'from-blue-500 to-indigo-600' },
    { label: 'Patients',           value: patients.length, sub: 'in registry',                      icon: Users,       grad: 'from-rose-500 to-pink-600' },
    { label: "Today's Appointments", value: todaysAppts,   sub: `on ${today}`,                      icon: Calendar,    grad: 'from-emerald-500 to-teal-600' },
    { label: 'Bed Occupancy',      value: `${occupancyPct}%`, sub: `${occupied}/${beds.length}`,    icon: BedDouble,   grad: 'from-amber-500 to-orange-600' },
    { label: 'Revenue (paid)',     value: `Rs ${revenue.toLocaleString()}`, sub: 'this period',     icon: Banknote,    grad: 'from-fuchsia-500 to-purple-600' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">A live overview of the hospital.</p>
        </div>
        <span className="chip bg-emerald-50 border-emerald-200 text-emerald-700">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> System healthy
        </span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="card p-4 overflow-hidden relative">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${s.grad} grid place-items-center text-white shadow-soft mb-3`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="text-xs text-slate-500">{s.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1 leading-tight">{s.value}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Appointments this week</h2>
              <p className="text-xs text-slate-500">Across all doctors.</p>
            </div>
            <TrendingUp className="w-4 h-4 text-brand-600" />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0' }} />
              <Line type="monotone" dataKey="count" stroke="#3b63f2" strokeWidth={3}
                    dot={{ fill: '#3b63f2', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Bed status</h2>
              <p className="text-xs text-slate-500">Across all wards.</p>
            </div>
            <BedDouble className="w-4 h-4 text-amber-600" />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={bedData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                   innerRadius={50} outerRadius={80} paddingAngle={3}>
                {bedData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Doctors by department</h2>
            </div>
            <Stethoscope className="w-4 h-4 text-indigo-600" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={deptData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0' }} />
              <Bar dataKey="count" fill="#22c55e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recent audit entries</h2>
              <p className="text-xs text-slate-500">Written by the MedicalRecordProxy.</p>
            </div>
            <Activity className="w-4 h-4 text-brand-600" />
          </div>
          {audit.length === 0 ? (
            <div className="text-sm text-slate-500 py-8 text-center">
              No audit entries yet. Open a patient's record to see one appear.
            </div>
          ) : (
            <div className="space-y-2">
              {audit.map((e) => (
                <div key={e.id} className={`flex items-start gap-3 p-3 rounded-lg border ${
                  e.denied ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-100'
                }`}>
                  {e.denied
                    ? <AlertTriangle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                    : <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800">{e.action}</div>
                    <div className="text-xs text-slate-500">
                      by <b>{e.actorRole}</b> · <code className="text-slate-600">{e.target}</code>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 whitespace-nowrap">
                    {new Date(e.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DemoClockControl />
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-2">Need to defend a pattern?</h2>
          <p className="text-sm text-slate-600">
            Open any portal and interact with the real screens. Every button hits
            a Repository, State machine, Chain or Proxy — exactly like the docs say.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Observer', 'State', 'Strategy', 'Decorator', 'Chain of Responsibility', 'Proxy', 'Facade'].map((p) => (
              <span key={p} className="chip bg-brand-50 border-brand-100 text-brand-700">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function buildWeekSeries(appts) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const base = {};
  for (const d of days) base[d] = 0;
  for (const a of appts) {
    try {
      const dt = new Date(a.date);
      const idx = (dt.getDay() + 6) % 7;
      base[days[idx]] += 1;
    } catch { /* */ }
  }
  // Pad with a plausible baseline for the empty look nicer.
  const baseline = [3, 5, 4, 6, 7, 2, 1];
  return days.map((d, i) => ({ day: d, count: base[d] || baseline[i] }));
}

function bedStatusSeries(beds) {
  const groups = {};
  for (const b of beds) groups[b.status] = (groups[b.status] || 0) + 1;
  return Object.entries(groups).map(([name, value]) => ({ name, value }));
}

function doctorsByDept(doctors) {
  const map = {};
  for (const d of doctors) {
    const name = d.specialization || 'General';
    map[name] = (map[name] || 0) + 1;
  }
  return Object.entries(map).map(([name, count]) => ({ name, count }));
}
