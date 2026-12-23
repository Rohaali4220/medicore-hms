import { TestTubes } from 'lucide-react';
import PortalShell from '../../components/PortalShell.jsx';

const nav = [
  { to: '/lab/queue', label: 'Test Queue', icon: TestTubes },
];

export default function LabLayout({ children }) {
  return (
    <PortalShell
      portalName="Laboratory"
      portalSubtitle="Lab Technician"
      loginPath="/lab/login"
      navItems={nav}
      accent="bg-gradient-to-br from-fuchsia-500 to-purple-600"
    >
      {children}
    </PortalShell>
  );
}
