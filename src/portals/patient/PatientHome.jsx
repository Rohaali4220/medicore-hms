import { Link } from 'react-router-dom';
import {
  Calendar, PillBottle, Receipt, Bell, ShieldCheck, Activity,
  CalendarPlus, Search, ArrowRight,
} from 'lucide-react';
import { SessionManager } from '../../services/SessionManager.js';
import {
  AppointmentRepository, PrescriptionRepository, BillRepository,
} from '../../repositories/index.js';
import { NotificationService } from '../../services/NotificationService.js';

export default function PatientHome() {
  const user = SessionManager.getUser();
  const today = new Date().toISOString().slice(0, 10);

  const myAppts = AppointmentRepository.where((a) => a.patientId === user?.id);
  const upcoming = myAppts.filter((a) => a.date >= today && a.status !== 'Cancelled');
  const myRx = PrescriptionRepository.where((r) => r.patientId === user?.id);
  const unpaid = BillRepository.where((b) => b.patientId === user?.id && b.status !== 'Paid');
  const unread = user ? NotificationService.listFor(user.id, { unreadOnly: true }).length : 0;

  const stats = [
    { label: 'Upcoming visits',    value: upcoming.length, icon: Calendar,     grad: 'from-emerald-500 to-teal-600', to: '/patient/appointments' },
    { label: 'Active prescriptions', value: myRx.filter((r) => r.status !== 'Cancelled').length, icon: PillBottle, grad: 'from-rose-500 to-pink-600', to: '/patient/prescriptions' },
    { label: 'Unpaid bills',        value: unpaid.length,  icon: Receipt,      grad: 'from-amber-500 to-orange-600', to: '/patient/bills' },
    { label: 'Notifications',      value: unread,         icon: Bell,          grad: 'from-fuchsia-500 to-purple-600', to: '/patient/notifications' },
  ];

  const quick = [
    { to: '/patient/book',    label: 'Book an appointment', icon: CalendarPlus, desc: 'Pick a doctor and a free slot.' },
    { to: '/patient/doctors', label: 'Find a doctor',       icon: Search,       desc: 'Browse by name or specialization.' },
    { to: '/patient/history', label: 'Medical history',     icon: Activity,     desc: 'Consultations, labs, prescriptions.' },
    { to: '/patient/insurance', label: 'Insurance claims',  icon: ShieldCheck,  desc: 'Submit a claim and track status.' },
  ];

  return (
    <div>
      {/* Greeting */}
      <div className="card p-6 md:p-8 mb-6 bg-gradient-to-br from-brand-50 to-white border-brand-100">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">Welcome back</div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">
              Hello, {user?.name ?? 'there'} 👋
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Here's a quick look at your care. Use the sidebar to explore.
            </p>
          </div>
          <Link to="/patient/book" className="btn-primary">
            Book now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="card p-5 hover:shadow-glow hover:-translate-y-0.5 transition-all">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${s.grad} grid place-items-center text-white mb-3`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="text-xs text-slate-500">{s.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{s.value}</div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <h2 className="text-lg font-semibold text-slate-900 mb-3">Quick actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        {quick.map((q) => (
          <Link key={q.to} to={q.to} className="card p-5 hover:shadow-glow transition-all group flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-brand-50 text-brand-600 grid place-items-center group-hover:bg-brand-100 transition-colors">
              <q.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-slate-900">{q.label}</div>
              <div className="text-sm text-slate-500">{q.desc}</div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
          </Link>
        ))}
      </div>

      {/* Upcoming visits */}
      {upcoming.length > 0 && (
        <>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Upcoming visits</h2>
          <div className="space-y-2">
            {upcoming.slice(0, 3).map((a) => (
              <div key={a.id} className="card p-4 flex items-center gap-4">
                <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-slate-900">{a.date} · {a.time}</div>
                  <div className="text-sm text-slate-500">{a.notes || 'Scheduled appointment'}</div>
                </div>
                <span className="chip bg-emerald-50 border-emerald-200 text-emerald-700">{a.status}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
