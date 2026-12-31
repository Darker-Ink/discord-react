import { Anchor, Button, Text } from 'discord-mana';
import { useFormSubmit } from '@/features/modals';
import { getGeneralError } from '@/features/auth/lib/getGeneralError';
import { CodeField } from '@/shared/components/CodeField';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import styles from './PhoneCodeForm.module.css';

interface PhoneCodeFormProps {
  title: string;
  description: string;
  onSubmit: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onCancel: () => void;
}

/** Discord sent a text message to know who it is. */
export const PhoneCodeForm = ({ title, description, onSubmit, onResend, onCancel }: PhoneCodeFormProps) => {
  const submission = useFormSubmit(onSubmit);
  const resend = useFormSubmit(onResend);
  const error = getGeneralError(submission, []) ?? getGeneralError(resend, []);

  return (
    <AuthBox>
      <div className={styles.form}>
        <AuthHeader
          title={title}
          description={
            <>
              {description} Didn&apos;t get a code? <Anchor onClick={() => void resend.submit()}>Resend Code</Anchor>
            </>
          }
        />

        <div>
          <CodeField aria-label="Confirmation code" onComplete={(code) => void submission.submit(code)} />

          {error && (
            <Text className={styles.error} variant="body-sm/normal" color="text-feedback-critical" role="alert">
              {error}
            </Text>
          )}
        </div>

        <Button variant="secondary" text="Cancel" fullWidth onClick={onCancel} />
      </div>
    </AuthBox>
  );
};
