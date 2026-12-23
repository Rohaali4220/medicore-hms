import {
  Home, Search, CalendarPlus, Calendar, PillBottle, FileText,
  Receipt, Bell, ShieldCheck,
} from 'lucide-react';
import PortalShell from '../../components/PortalShell.jsx';
import { SessionManager } from '../../services/SessionManager.js';
import { NotificationService } from '../../services/NotificationService.js';

export default function PatientLayout({ children }) {
  const user = SessionManager.getUser();
  const unread = user ? NotificationService.listFor(user.id, { unreadOnly: true }).length : 0;

  const nav = [
    { to: '/patient/home',          label: 'Home',             icon: Home },
    { to: '/patient/doctors',       label: 'Find a Doctor',    icon: Search },
    { to: '/patient/book',          label: 'Book Appointment', icon: CalendarPlus },
    { to: '/patient/appointments',  label: 'My Appointments',  icon: Calendar },
    { to: '/patient/prescriptions', label: 'Prescriptions',    icon: PillBottle },
    { to: '/patient/history',       label: 'Medical History',  icon: FileText },
    { to: '/patient/bills',         label: 'Bills',            icon: Receipt },
    { to: '/patient/insurance',     label: 'Insurance',        icon: ShieldCheck },
    { to: '/patient/notifications', label: 'Notifications',    icon: Bell, badge: unread },
  ];

  return (
    <PortalShell
      portalName="Patient Portal"
      portalSubtitle="Patient"
      loginPath="/patient/login"
      navItems={nav}
      accent="bg-gradient-to-br from-rose-500 to-pink-600"
    >
      {children}
    </PortalShell>
  );
}
