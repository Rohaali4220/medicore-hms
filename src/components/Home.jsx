import { Link } from 'react-router-dom';
import {
  Stethoscope, UserRound, Users, Pill, FlaskConical, ClipboardList,
  ShieldCheck, Activity, Zap, ArrowRight, Code2, Heart,
} from 'lucide-react';

const portals = [
  { path: '/admin/login',     label: 'Admin',      owner: 'Roha Ali',        icon: ShieldCheck,   grad: 'from-blue-500 to-indigo-600',     desc: 'Manage staff, departments, beds and billing rates.' },
  { path: '/doctor/login',    label: 'Doctor',     owner: 'Abdul Raffay',    icon: Stethoscope,   grad: 'from-emerald-500 to-teal-600',    desc: 'See appointments, write prescriptions, order labs.' },
  { path: '/patient/login',   label: 'Patient',    owner: 'Abdullah Safdar', icon: UserRound,     grad: 'from-rose-500 to-pink-600',       desc: 'Book care, read records, pay bills, file insurance.' },
  { path: '/pharmacy/login',  label: 'Pharmacy',   owner: 'Abdullah Bhatti', icon: Pill,          grad: 'from-amber-500 to-orange-600',    desc: 'Dispense queue with allergy, interaction, stock checks.' },
  { path: '/lab/login',       label: 'Laboratory', owner: 'Abdul Raffay',    icon: FlaskConical,  grad: 'from-fuchsia-500 to-purple-600',  desc: 'Process orders, enter results, flag abnormal values.' },
  { path: '/frontdesk/login', label: 'Front Desk', owner: 'Roha Ali',        icon: ClipboardList, grad: 'from-cyan-500 to-blue-600',       desc: 'Walk-ins, admissions, discharges, insurance claims.' },
];

const patterns = [
  { name: 'Singleton',   family: 'Creational' },
  { name: 'Factory',     family: 'Creational' },
  { name: 'Observer',    family: 'Behavioural' },
  { name: 'State',       family: 'Behavioural' },
  { name: 'Strategy',    family: 'Behavioural' },
  { name: 'Chain of Responsibility', family: 'Behavioural' },
  { name: 'Decorator',   family: 'Structural' },
  { name: 'Proxy',       family: 'Structural' },
  { name: 'Repository',  family: 'Structural' },
  { name: 'Facade',      family: 'Structural' },
];

const team = [
  { name: 'Roha Ali',        roll: 'F2024-0303', gh: 'rohaali4220',    portal: 'Admin + Front Desk' },
  { name: 'Abdul Raffay',    roll: 'F2024-1150', gh: 'f2024-1150-byte', portal: 'Doctor + Laboratory' },
  { name: 'Abdullah Safdar', roll: '—',          gh: 'abdullah1096',   portal: 'Patient' },
  { name: 'Abdullah Bhatti', roll: '—',          gh: 'abd781-f',       portal: 'Pharmacy' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-hero">
      {/* Top navigation */}
      <header className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white shadow-glow">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-lg text-slate-900">MediCore</div>
            <div className="text-xs text-slate-500 -mt-0.5">Hospital Management System</div>
          </div>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          <a href="#portals" className="hover:text-slate-900">Portals</a>
          <a href="#architecture" className="hover:text-slate-900">Architecture</a>
          <a href="#team" className="hover:text-slate-900">Team</a>
          <a href="https://github.com/Rohaali4220/medicore-hms"
             className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900">
            <Code2 className="w-4 h-4" /> GitHub
          </a>
        </nav>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-10 pb-16 md:pt-16 md:pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-white border border-brand-100 rounded-full px-3 py-1 text-xs text-brand-700 shadow-soft mb-6">
          <Zap className="w-3.5 h-3.5" />
          CS-414 Software Design & Architecture · FAST-NUCES · Fall 2026
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Six portals.<br />
          <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">
            One hospital, running live.
          </span>
        </h1>
        <p className="max-w-2xl mx-auto mt-6 text-lg text-slate-600">
          A fully frontend hospital management system — appointments, prescriptions,
          labs, admissions, billing and insurance — built on a Layered architecture
          with <b>11 design patterns</b> and a cross-portal Event Bus.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/admin/login" className="btn-primary">
            Try Admin portal <ArrowRight className="w-4 h-4" />
          </Link>
          <a href="#portals" className="btn-secondary">
            Browse all six portals
          </a>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
          {['11 patterns', '5 state machines', 'Event bus', 'Role guards', 'Audit log', 'Demo clock'].map((t) => (
            <span key={t} className="chip bg-white border-slate-200 text-slate-600">
              <Activity className="w-3 h-3 text-brand-500" /> {t}
            </span>
          ))}
        </div>
      </section>

      {/* Portals grid */}
      <section id="portals" className="max-w-7xl mx-auto px-6 pb-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">The six portals</div>
            <h2 className="text-3xl font-bold text-slate-900 mt-1">Pick a role to sign in</h2>
          </div>
          <div className="hidden md:block text-sm text-slate-500">
            Each portal has its own role guard and routes.
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {portals.map((p) => (
            <Link key={p.path} to={p.path} className="group card p-6 hover:shadow-glow hover:-translate-y-0.5 transition-all">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${p.grad} grid place-items-center text-white mb-4 shadow-soft`}>
                <p.icon className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-brand-700 transition-colors">
                  {p.label} Portal
                </h3>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="text-sm text-slate-600 mt-1.5">{p.desc}</p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                <Users className="w-3.5 h-3.5" /> Owned by {p.owner}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Architecture / Patterns */}
      <section id="architecture" className="max-w-7xl mx-auto px-6 pb-16">
        <div className="card p-8 md:p-10 bg-gradient-to-br from-white to-brand-50">
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">Architecture</div>
              <h2 className="text-3xl font-bold text-slate-900 mt-1">Layered + Event Bus</h2>
              <p className="text-slate-600 mt-3 max-w-md">
                UI never touches storage directly. Every portal flows: Presentation →
                Service → Repository → JSON + localStorage. A cross-cutting Event Bus
                lets one portal react to another in real time.
              </p>
              <div className="mt-6 space-y-2 text-sm">
                {[
                  'Presentation Layer — 6 portal UIs',
                  'Controller / Service Layer — business rules',
                  'Repository Layer — isolates storage',
                  'Data Layer — JSON seed + localStorage',
                  'Event Bus — Observer backbone across tabs',
                ].map((l) => (
                  <div key={l} className="flex items-center gap-2 text-slate-700">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                    {l}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">11 design patterns · 3 families</div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">All implemented and tested</h3>
              <div className="mt-5 grid grid-cols-2 gap-2">
                {patterns.map((pt) => (
                  <div key={pt.name} className="bg-white border border-slate-200 rounded-lg px-3 py-2">
                    <div className="font-semibold text-slate-800 text-sm">{pt.name}</div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-400 mt-0.5">{pt.family}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="max-w-7xl mx-auto px-6 pb-16">
        <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">Team</div>
        <h2 className="text-3xl font-bold text-slate-900 mt-1 mb-6">Who built what</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {team.map((m) => (
            <div key={m.name} className="card p-5">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white font-bold text-lg mb-3 shadow-soft">
                {m.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </div>
              <div className="font-semibold text-slate-900">{m.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{m.roll}</div>
              <div className="text-xs text-brand-700 mt-2 font-medium">{m.portal}</div>
              <a href={`https://github.com/${m.gh}`} target="_blank" rel="noreferrer"
                 className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 mt-3">
                <Code2 className="w-3 h-3" /> @{m.gh}
              </a>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-6 text-sm text-slate-500 flex flex-wrap justify-between gap-3">
          <div>© 2026 MediCore · Built for CS-414, FAST-NUCES, Fall 2026.</div>
          <div className="flex items-center gap-4">
            <a href="https://github.com/Rohaali4220/medicore-hms" className="hover:text-slate-800">GitHub</a>
            <a href="#portals" className="hover:text-slate-800">Portals</a>
            <a href="#architecture" className="hover:text-slate-800">Architecture</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
