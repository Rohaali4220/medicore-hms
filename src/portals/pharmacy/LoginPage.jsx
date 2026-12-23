import { Pill } from 'lucide-react';
import PortalLogin from '../../components/PortalLogin.jsx';

export default function PharmacyLogin() {
  return (
    <PortalLogin
      portalName="Pharmacy"
      role="pharmacy"
      afterLoginPath="/pharmacy/queue"
      accentFrom="from-amber-500" accentTo="to-orange-600"
      icon={Pill}
      hint="Dispense prescriptions after allergy, interaction and stock checks."
    />
  );
}
