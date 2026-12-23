import { Users, DoorOpen, DoorClosed, ShieldCheck } from 'lucide-react';
import PortalShell from '../../components/PortalShell.jsx';

const nav = [
  { to: '/frontdesk/queue',     label: 'Walk-In Queue',    icon: Users },
  { to: '/frontdesk/admit',     label: 'Admission',        icon: DoorOpen },
  { to: '/frontdesk/discharge', label: 'Discharge',        icon: DoorClosed },
  { to: '/frontdesk/insurance', label: 'Insurance Claims', icon: ShieldCheck },
];

export default function FrontDeskLayout({ children }) {
  return (
    <PortalShell
      portalName="Front Desk"
      portalSubtitle="Reception"
      loginPath="/frontdesk/login"
      navItems={nav}
      accent="bg-gradient-to-br from-cyan-500 to-blue-600"
    >
      {children}
    </PortalShell>
  );
}
