import { Routes, Route, Navigate, Link } from 'react-router-dom';
import RoleGuard from './components/auth/RoleGuard.jsx';

import AdminLayout     from './portals/admin/AdminLayout.jsx';
import AdminLogin      from './portals/admin/LoginPage.jsx';
import AdminDashboard  from './portals/admin/Dashboard.jsx';
import AuditLogView    from './portals/admin/AuditLogView.jsx';
import DoctorsManagement    from './portals/admin/DoctorsManagement.jsx';
import DepartmentsWards     from './portals/admin/DepartmentsWards.jsx';
import PatientsOverview     from './portals/admin/PatientsOverview.jsx';
import AppointmentsOversight from './portals/admin/AppointmentsOversight.jsx';
import BillingRates         from './portals/admin/BillingRates.jsx';

import DoctorLayout        from './portals/doctor/DoctorLayout.jsx';
import DoctorLogin         from './portals/doctor/LoginPage.jsx';
import SchedulePage        from './portals/doctor/SchedulePage.jsx';
import PrescriptionWriter  from './portals/doctor/PrescriptionWriter.jsx';
import LeavePage           from './portals/doctor/LeavePage.jsx';
import MyPatients          from './portals/doctor/MyPatients.jsx';
import ConsultationNotes   from './portals/doctor/ConsultationNotes.jsx';
import DoctorNotifications from './portals/doctor/DoctorNotifications.jsx';

import LabLogin   from './portals/lab/LoginPage.jsx';
import LabQueue   from './portals/lab/LabQueue.jsx';

import PatientLayout        from './portals/patient/PatientLayout.jsx';
import PatientLogin         from './portals/patient/LoginPage.jsx';
import PatientRegister      from './portals/patient/RegisterPage.jsx';
import DoctorsBrowse        from './portals/patient/DoctorsBrowse.jsx';
import BookAppointment      from './portals/patient/BookAppointment.jsx';
import MyAppointments       from './portals/patient/MyAppointments.jsx';
import MyPrescriptions      from './portals/patient/MyPrescriptions.jsx';
import MedicalHistory       from './portals/patient/MedicalHistory.jsx';
import BillsPage            from './portals/patient/BillsPage.jsx';
import NotificationsPage    from './portals/patient/NotificationsPage.jsx';
import InsurancePage        from './portals/patient/InsurancePage.jsx';

import PharmacyLogin        from './portals/pharmacy/LoginPage.jsx';
import DispenseQueue        from './portals/pharmacy/DispenseQueue.jsx';

import FrontDeskLogin       from './portals/frontdesk/LoginPage.jsx';
import FrontDeskLayout      from './portals/frontdesk/FrontDeskLayout.jsx';
import WalkInQueue          from './portals/frontdesk/WalkInQueue.jsx';
import AdmissionFlow        from './portals/frontdesk/AdmissionFlow.jsx';
import DischargeFlow        from './portals/frontdesk/DischargeFlow.jsx';
import InsuranceProcessing  from './portals/frontdesk/InsuranceProcessing.jsx';

// Make sure the EventBus observers wake up at app boot.
import './services/NotificationService.js';

/**
 * Root router for MediCore.
 * Each portal lives under its own route tree and is protected by <RoleGuard>.
 *   - Admin + Front Desk     → Roha Ali (@rohaali4220)
 *   - Doctor + Laboratory    → Abdul Raffay (@f2024-1150-byte)
 *   - Patient + Insurance    → Abdullah Safdar (@abdullah1096)
 *   - Pharmacy + Dispense    → Abdullah Bhatti (@abd781-f)
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      {/* ADMIN — Roha */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin/*"
        element={
          <RoleGuard allow="admin" loginPath="/admin/login">
            <AdminLayout>
              <Routes>
                <Route path="dashboard"    element={<AdminDashboard />} />
                <Route path="doctors"      element={<DoctorsManagement />} />
                <Route path="departments"  element={<DepartmentsWards />} />
                <Route path="patients"     element={<PatientsOverview />} />
                <Route path="appointments" element={<AppointmentsOversight />} />
                <Route path="billing"      element={<BillingRates />} />
                <Route path="audit"        element={<AuditLogView />} />
                <Route path="*"            element={<Navigate to="dashboard" replace />} />
              </Routes>
            </AdminLayout>
          </RoleGuard>
        }
      />

      {/* DOCTOR — Raffay */}
      <Route path="/doctor/login" element={<DoctorLogin />} />
      <Route
        path="/doctor/*"
        element={
          <RoleGuard allow="doctor" loginPath="/doctor/login">
            <DoctorLayout>
              <Routes>
                <Route path="schedule"       element={<SchedulePage />} />
                <Route path="leave"          element={<LeavePage />} />
                <Route path="patients"       element={<MyPatients />} />
                <Route path="prescriptions"  element={<PrescriptionWriter />} />
                <Route path="notes"          element={<ConsultationNotes />} />
                <Route path="notifications"  element={<DoctorNotifications />} />
                <Route path="*"              element={<Navigate to="schedule" replace />} />
              </Routes>
            </DoctorLayout>
          </RoleGuard>
        }
      />

      {/* LAB — Raffay */}
      <Route path="/lab/login" element={<LabLogin />} />
      <Route
        path="/lab/*"
        element={
          <RoleGuard allow="lab" loginPath="/lab/login">
            <Routes>
              <Route path="queue" element={<LabQueue />} />
              <Route path="*"     element={<Navigate to="queue" replace />} />
            </Routes>
          </RoleGuard>
        }
      />

      {/* PATIENT — Safdar */}
      <Route path="/patient/login"    element={<PatientLogin />} />
      <Route path="/patient/register" element={<PatientRegister />} />
      <Route
        path="/patient/*"
        element={
          <RoleGuard allow="patient" loginPath="/patient/login">
            <PatientLayout>
              <Routes>
                <Route path="home"           element={<PatientHome />} />
                <Route path="doctors"        element={<DoctorsBrowse />} />
                <Route path="book"           element={<BookAppointment />} />
                <Route path="appointments"   element={<MyAppointments />} />
                <Route path="prescriptions"  element={<MyPrescriptions />} />
                <Route path="history"        element={<MedicalHistory />} />
                <Route path="bills"          element={<BillsPage />} />
                <Route path="notifications"  element={<NotificationsPage />} />
                <Route path="insurance"      element={<InsurancePage />} />
                <Route path="*"              element={<Navigate to="home" replace />} />
              </Routes>
            </PatientLayout>
          </RoleGuard>
        }
      />

      {/* PHARMACY — Bhatti */}
      <Route path="/pharmacy/login" element={<PharmacyLogin />} />
      <Route
        path="/pharmacy/*"
        element={
          <RoleGuard allow="pharmacy" loginPath="/pharmacy/login">
            <Routes>
              <Route path="queue" element={<DispenseQueue />} />
              <Route path="*"     element={<Navigate to="queue" replace />} />
            </Routes>
          </RoleGuard>
        }
      />

      {/* FRONT DESK — Roha */}
      <Route path="/frontdesk/login" element={<FrontDeskLogin />} />
      <Route
        path="/frontdesk/*"
        element={
          <RoleGuard allow="frontdesk" loginPath="/frontdesk/login">
            <FrontDeskLayout>
              <Routes>
                <Route path="queue"      element={<WalkInQueue />} />
                <Route path="admit"      element={<AdmissionFlow />} />
                <Route path="discharge"  element={<DischargeFlow />} />
                <Route path="insurance"  element={<InsuranceProcessing />} />
                <Route path="*"          element={<Navigate to="queue" replace />} />
              </Routes>
            </FrontDeskLayout>
          </RoleGuard>
        }
      />
    </Routes>
  );
}

function PatientHome() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-3">Welcome</h1>
      <p className="text-slate-600">
        Use the sidebar to book an appointment, view your prescriptions,
        bills, insurance claims, or notifications.
      </p>
    </div>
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
          <Link key={p.path} to={p.path}
            className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition border border-slate-200">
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
