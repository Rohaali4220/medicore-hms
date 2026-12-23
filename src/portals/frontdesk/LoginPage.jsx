import { ClipboardList } from 'lucide-react';
import PortalLogin from '../../components/PortalLogin.jsx';

export default function FrontDeskLogin() {
  return (
    <PortalLogin
      portalName="Front Desk"
      role="frontdesk"
      afterLoginPath="/frontdesk/queue"
      accentFrom="from-cyan-500" accentTo="to-blue-600"
      icon={ClipboardList}
      hint="Register walk-ins, run admissions, process discharges."
    />
  );
}
