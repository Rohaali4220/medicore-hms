import { ListChecks } from 'lucide-react';
import PortalShell from '../../components/PortalShell.jsx';

const nav = [
  { to: '/pharmacy/queue', label: 'Dispense Queue', icon: ListChecks },
];

export default function PharmacyLayout({ children }) {
  return (
    <PortalShell
      portalName="Pharmacy"
      portalSubtitle="Pharmacist"
      loginPath="/pharmacy/login"
      navItems={nav}
      accent="bg-gradient-to-br from-amber-500 to-orange-600"
    >
      {children}
    </PortalShell>
  );
}
