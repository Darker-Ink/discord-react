import { getErrorMessage } from '@discord-react/core';
import { Button, Stack, TextButton, TextInput } from 'discord-mana';
import { useState } from 'react';
import { useRequest } from '@/features/auth/hooks/useRequest';
import { AuthBox } from './AuthBox';

interface PhoneCodeFormProps {
  onSubmit: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onCancel: () => void;
}

/** Discord wants to know who it is when someone logs in from a new place with a phone number. */
export const PhoneCodeForm = ({ onSubmit, onResend, onCancel }: PhoneCodeFormProps) => {
  const [code, setCode] = useState('');
  const submission = useRequest(onSubmit);
  const resend = useRequest(onResend);
  const error = submission.error ?? resend.error;

  return (
    <AuthBox
      title="Enter your confirmation code to verify it's you"
      description="We don't recognize this location. We sent a confirmation code to the phone number of this account."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submission.run(code.trim());
        }}
      >
        <Stack gap={20}>
          <Stack gap={8}>
            <TextInput
              label="Confirmation Code"
              placeholder="6-digit code"
              value={code}
              error={error ? getErrorMessage(error) : undefined}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
              onChange={setCode}
            />

            <TextButton
              text="Resend Code"
              textVariant="body-sm/normal"
              disabled={resend.isLoading}
              onClick={() => void resend.run()}
            />
          </Stack>

          <Stack gap={8}>
            <Button type="submit" text="Confirm" fullWidth loading={submission.isLoading} />
            <Button variant="secondary" text="Cancel" fullWidth onClick={onCancel} />
          </Stack>
        </Stack>
      </form>
    </AuthBox>
  );
};
