import { UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import PortalLogin from '../../components/PortalLogin.jsx';

export default function PatientLogin() {
  return (
    <PortalLogin
      portalName="Patient"
      role="patient"
      afterLoginPath="/patient/home"
      accentFrom="from-rose-500" accentTo="to-pink-600"
      icon={UserRound}
      hint="Sign in to book care and view your records."
      extraFooter={
        <div className="mt-4 text-sm text-center text-slate-600">
          No account?{' '}
          <Link to="/patient/register" className="text-brand-600 hover:underline font-semibold">
            Register as a patient
          </Link>
        </div>
      }
    />
  );
}
