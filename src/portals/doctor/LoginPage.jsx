import { Stethoscope } from 'lucide-react';
import PortalLogin from '../../components/PortalLogin.jsx';

export default function DoctorLogin() {
  return (
    <PortalLogin
      portalName="Doctor"
      role="doctor"
      afterLoginPath="/doctor/schedule"
      accentFrom="from-emerald-500" accentTo="to-teal-600"
      icon={Stethoscope}
      hint="See today's schedule, write prescriptions, order labs."
    />
  );
}
