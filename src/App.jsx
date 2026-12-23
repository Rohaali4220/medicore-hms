import { Routes, Route, Navigate } from 'react-router-dom';
import RoleGuard from './components/auth/RoleGuard.jsx';
import Home from './components/Home.jsx';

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

import LabLayout from './portals/lab/LabLayout.jsx';
import LabLogin  from './portals/lab/LoginPage.jsx';
import LabQueue  from './portals/lab/LabQueue.jsx';

import PatientLayout        from './portals/patient/PatientLayout.jsx';
import PatientLogin         from './portals/patient/LoginPage.jsx';
import PatientRegister      from './portals/patient/RegisterPage.jsx';
import PatientHomePage      from './portals/patient/PatientHome.jsx';
import DoctorsBrowse        from './portals/patient/DoctorsBrowse.jsx';
import BookAppointment      from './portals/patient/BookAppointment.jsx';
import MyAppointments       from './portals/patient/MyAppointments.jsx';
import MyPrescriptions      from './portals/patient/MyPrescriptions.jsx';
import MedicalHistory       from './portals/patient/MedicalHistory.jsx';
import BillsPage            from './portals/patient/BillsPage.jsx';
import NotificationsPage    from './portals/patient/NotificationsPage.jsx';
import InsurancePage        from './portals/patient/InsurancePage.jsx';

import PharmacyLayout       from './portals/pharmacy/PharmacyLayout.jsx';
import PharmacyLogin        from './portals/pharmacy/LoginPage.jsx';
import DispenseQueue        from './portals/pharmacy/DispenseQueue.jsx';

import FrontDeskLogin       from './portals/frontdesk/LoginPage.jsx';
import FrontDeskLayout      from './portals/frontdesk/FrontDeskLayout.jsx';
import WalkInQueue          from './portals/frontdesk/WalkInQueue.jsx';
import AdmissionFlow        from './portals/frontdesk/AdmissionFlow.jsx';
import DischargeFlow        from './portals/frontdesk/DischargeFlow.jsx';
import InsuranceProcessing  from './portals/frontdesk/InsuranceProcessing.jsx';

// Wake up EventBus observers at app boot.
import './services/NotificationService.js';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      {/* ADMIN — Roha */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/*" element={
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
      } />

      {/* DOCTOR — Raffay */}
      <Route path="/doctor/login" element={<DoctorLogin />} />
      <Route path="/doctor/*" element={
        <RoleGuard allow="doctor" loginPath="/doctor/login">
          <DoctorLayout>
            <Routes>
              <Route path="schedule"       element={<SchedulePage />} />
              <Route path="prescriptions"  element={<PrescriptionWriter />} />
              <Route path="*"              element={<Navigate to="schedule" replace />} />
            </Routes>
          </DoctorLayout>
        </RoleGuard>
      } />

      {/* LAB — Raffay */}
      <Route path="/lab/login" element={<LabLogin />} />
      <Route path="/lab/*" element={
        <RoleGuard allow="lab" loginPath="/lab/login">
          <LabLayout>
            <Routes>
              <Route path="queue" element={<LabQueue />} />
              <Route path="*"     element={<Navigate to="queue" replace />} />
            </Routes>
          </LabLayout>
        </RoleGuard>
      } />

      {/* PATIENT — Safdar */}
      <Route path="/patient/login"    element={<PatientLogin />} />
      <Route path="/patient/register" element={<PatientRegister />} />
      <Route path="/patient/*" element={
        <RoleGuard allow="patient" loginPath="/patient/login">
          <PatientLayout>
            <Routes>
              <Route path="home"           element={<PatientHomePage />} />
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
      } />

      {/* PHARMACY — Bhatti */}
      <Route path="/pharmacy/login" element={<PharmacyLogin />} />
      <Route path="/pharmacy/*" element={
        <RoleGuard allow="pharmacy" loginPath="/pharmacy/login">
          <PharmacyLayout>
            <Routes>
              <Route path="queue" element={<DispenseQueue />} />
              <Route path="*"     element={<Navigate to="queue" replace />} />
            </Routes>
          </PharmacyLayout>
        </RoleGuard>
      } />

      {/* FRONT DESK — Roha */}
      <Route path="/frontdesk/login" element={<FrontDeskLogin />} />
      <Route path="/frontdesk/*" element={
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
      } />
    </Routes>
  );
}
