import { getErrorMessage } from '@discord-react/core';
import { Anchor, Button, Text } from 'discord-mana';
import { useRequest } from '@/features/auth/hooks/useRequest';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import { CodeInput } from './CodeInput';
import styles from './PhoneCodeForm.module.css';

interface PhoneCodeFormProps {
  onSubmit: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onCancel: () => void;
}

/** Discord wants to know who it is when someone logs in from a new place with a phone number. */
export const PhoneCodeForm = ({ onSubmit, onResend, onCancel }: PhoneCodeFormProps) => {
  const submission = useRequest(onSubmit);
  const resend = useRequest(onResend);
  const error = submission.error ?? resend.error;

  return (
    <AuthBox>
      <div className={styles.form}>
        <AuthHeader
          title="Enter your confirmation code to verify it's you"
          description={
            <>
              We don’t recognize this location. We sent a confirmation code to the phone number connected to this
              account. Didn&apos;t get a code? <Anchor onClick={() => void resend.run()}>Resend Code</Anchor>
            </>
          }
        />

        <div>
          <CodeInput aria-label="Confirmation code" onSubmit={(code) => void submission.run(code)} />

          {error !== null && (
            <Text className={styles.error} variant="body-sm/normal" color="text-feedback-critical" role="alert">
              {getErrorMessage(error)}
            </Text>
          )}
        </div>

        <Button variant="secondary" text="Cancel" fullWidth onClick={onCancel} />
      </div>
    </AuthBox>
  );
};
