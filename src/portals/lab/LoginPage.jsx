import { FlaskConical } from 'lucide-react';
import PortalLogin from '../../components/PortalLogin.jsx';

export default function LabLogin() {
  return (
    <PortalLogin
      portalName="Laboratory"
      role="lab"
      afterLoginPath="/lab/queue"
      accentFrom="from-fuchsia-500" accentTo="to-purple-600"
      icon={FlaskConical}
      hint="Collect samples, enter results, flag abnormal values."
    />
  );
}
