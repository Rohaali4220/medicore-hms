import { Routes, Route, Navigate, Link } from 'react-router-dom';
import RoleGuard from './components/auth/RoleGuard.jsx';
import AdminLayout from './portals/admin/AdminLayout.jsx';
import AdminLogin from './portals/admin/LoginPage.jsx';
import AdminDashboard from './portals/admin/Dashboard.jsx';

/**
 * Root router for MediCore.
 * Each portal lives under its own route tree and is protected by <RoleGuard>.
 * Other portals will be plugged in by their respective owners:
 *   - Doctor + Laboratory  → Abdul Raffay
 *   - Patient + Insurance  → Abdullah Safdar
 *   - Pharmacy             → Abdullah Bhatti
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin/*"
        element={
          <RoleGuard allow="admin" loginPath="/admin/login">
            <AdminLayout>
              <Routes>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="dashboard" replace />} />
              </Routes>
            </AdminLayout>
          </RoleGuard>
        }
      />
      {/* Placeholder stubs for teammates — each owner replaces these. */}
      <Route path="/doctor/*"    element={<PortalStub name="Doctor"     owner="Abdul Raffay" />} />
      <Route path="/patient/*"   element={<PortalStub name="Patient"    owner="Abdullah Safdar" />} />
      <Route path="/pharmacy/*"  element={<PortalStub name="Pharmacy"   owner="Abdullah Bhatti" />} />
      <Route path="/lab/*"       element={<PortalStub name="Laboratory" owner="Abdul Raffay" />} />
      <Route path="/frontdesk/*" element={<PortalStub name="Front Desk" owner="Roha Ali" />} />
    </Routes>
  );
}

function Home() {
  const portals = [
    { path: '/admin/login',     label: 'Admin',      owner: 'Roha Ali' },
    { path: '/doctor/login',    label: 'Doctor',     owner: 'Abdul Raffay' },
    { path: '/patient/login',   label: 'Patient',    owner: 'Abdullah Safdar' },
    { path: '/pharmacy/login',  label: 'Pharmacy',   owner: 'Abdullah Bhatti' },
    { path: '/lab/login',       label: 'Laboratory', owner: 'Abdul Raffay' },
    { path: '/frontdesk/login', label: 'Front Desk', owner: 'Roha Ali' },
  ];
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-brand-700 mb-2">MediCore</h1>
      <p className="text-slate-600 mb-8">Hospital Management System — CS-414 (Fall 2026)</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl">
        {portals.map((p) => (
          <Link
            key={p.path}
            to={p.path}
            className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition border border-slate-200"
          >
            <div className="text-xl font-semibold text-brand-600">{p.label}</div>
            <div className="text-sm text-slate-500 mt-1">Owner: {p.owner}</div>
          </Link>
        ))}
      </div>
    </main>
  );
}

function PortalStub({ name, owner }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-2xl font-bold text-slate-700">{name} Portal</h1>
      <p className="text-slate-500 mt-2">To be built by {owner}.</p>
      <Link to="/" className="mt-6 text-brand-600 hover:underline">← Back to home</Link>
    </main>
  );
}
