import {
  LayoutDashboard, Stethoscope, Building2, Users, Calendar,
  Banknote, Activity, FileBarChart, UserCog,
} from 'lucide-react';
import PortalShell from '../../components/PortalShell.jsx';

const nav = [
  { to: '/admin/dashboard',    label: 'Dashboard',          icon: LayoutDashboard },
  { to: '/admin/doctors',      label: 'Doctors',            icon: Stethoscope },
  { to: '/admin/departments',  label: 'Departments & Wards', icon: Building2 },
  { to: '/admin/patients',     label: 'Patients',           icon: Users },
  { to: '/admin/appointments', label: 'Appointments',       icon: Calendar },
  { to: '/admin/billing',      label: 'Billing Rates',      icon: Banknote },
  { to: '/admin/audit',        label: 'Audit Log',          icon: Activity },
];

export default function AdminLayout({ children }) {
  return (
    <PortalShell
      portalName="Admin Portal"
      portalSubtitle="Administrator"
      loginPath="/admin/login"
      navItems={nav}
      accent="bg-gradient-to-br from-blue-500 to-indigo-600"
    >
      {children}
    </PortalShell>
  );
}
