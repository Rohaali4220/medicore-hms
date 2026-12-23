import { ShieldCheck } from 'lucide-react';
import PortalLogin from '../../components/PortalLogin.jsx';

export default function AdminLogin() {
  return (
    <PortalLogin
      portalName="Admin"
      role="admin"
      afterLoginPath="/admin/dashboard"
      accentFrom="from-blue-500" accentTo="to-indigo-600"
      icon={ShieldCheck}
      hint="Manage the hospital — staff, departments, beds, rates and the audit log."
    />
  );
}
