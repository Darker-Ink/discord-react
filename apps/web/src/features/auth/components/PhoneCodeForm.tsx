import { intl, t } from '@discord-react/intl';
import { Button, Text } from 'discord-mana';
import { useFormSubmit } from '@/features/modals';
import { showAnswer } from '@/features/auth/lib/showAnswer';
import { CodeField } from '@/shared/components/CodeField';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import styles from './PhoneCodeForm.module.css';

interface PhoneCodeFormProps {
  title: string;

  /** With a link to send the code again. */
  description: typeof t.PHONE_IP_AUTHORIZATION_SUBTITLE_RESEND;

  onSubmit: (code: string) => Promise<void>;
  onResend: () => void;
  onCancel: () => void;
}

/** Discord sent a text message to know who it is. */
export const PhoneCodeForm = ({ title, description, onSubmit, onResend, onCancel }: PhoneCodeFormProps) => {
  const { submit, error } = useFormSubmit(showAnswer(onSubmit));

  return (
    <AuthBox>
      <div className={styles.form}>
        <AuthHeader title={title} description={intl.format(description, { onResendClick: onResend })} />

        <div>
          <CodeField aria-label={title} onComplete={(code) => void submit(code)} />

          {error && (
            <Text className={styles.error} variant="body-sm/normal" color="text-feedback-critical" role="alert">
              {error}
            </Text>
          )}
        </div>

        <Button variant="secondary" text={intl.string(t.CANCEL)} fullWidth onClick={onCancel} />
      </div>
    </AuthBox>
  );
};
