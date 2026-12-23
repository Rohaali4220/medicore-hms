import {
  Calendar, Plane, Users, PillBottle, ClipboardEdit, Bell, Stethoscope,
} from 'lucide-react';
import PortalShell from '../../components/PortalShell.jsx';
import { SessionManager } from '../../services/SessionManager.js';
import { NotificationService } from '../../services/NotificationService.js';

export default function DoctorLayout({ children }) {
  const user = SessionManager.getUser();
  const unread = user ? NotificationService.listFor(user.id, { unreadOnly: true }).length : 0;

  const nav = [
    { to: '/doctor/schedule',      label: 'Schedule',        icon: Calendar },
    { to: '/doctor/leave',         label: 'Mark Leave',      icon: Plane },
    { to: '/doctor/patients',      label: 'My Patients',     icon: Users },
    { to: '/doctor/prescriptions', label: 'Prescriptions',   icon: PillBottle },
    { to: '/doctor/notes',         label: 'Consultation Notes', icon: ClipboardEdit },
    { to: '/doctor/notifications', label: 'Notifications',   icon: Bell, badge: unread },
  ];

  return (
    <PortalShell
      portalName="Doctor Portal"
      portalSubtitle="Physician"
      loginPath="/doctor/login"
      navItems={nav}
      accent="bg-gradient-to-br from-emerald-500 to-teal-600"
    >
      {children}
    </PortalShell>
  );
}
