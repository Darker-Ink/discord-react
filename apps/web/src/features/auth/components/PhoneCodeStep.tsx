import { intl, t } from '@discord-react/intl';
import type { Login } from '@/features/auth/hooks/useLogin';
import { PhoneCodeForm } from './PhoneCodeForm';

interface PhoneCodeStepProps {
  step: 'phone-verification' | 'password-reset';
  login: Login;
  onCancel?: () => void;
}

/** The text message is for a new location, or for a new password. */
export const PhoneCodeStep = ({ step, login, onCancel }: PhoneCodeStepProps) =>
  step === 'phone-verification' ? (
    <PhoneCodeForm
      title={intl.string(t.PHONE_IP_AUTHORIZATION_TITLE)}
      description={t.PHONE_IP_AUTHORIZATION_SUBTITLE_RESEND}
      onSubmit={login.verifyLocation}
      onResend={login.resendPhoneCode}
      onCancel={onCancel}
    />
  ) : (
    <PhoneCodeForm
      title={intl.string(t.PASSWORD_RECOVERY_VERIFY_PHONE_TITLE)}
      description={t.PASSWORD_RECOVERY_VERIFY_PHONE_SUBTITLE_RESEND}
      onSubmit={login.verifyPasswordReset}
      onResend={login.resendPhoneCode}
      onCancel={onCancel}
    />
  );
