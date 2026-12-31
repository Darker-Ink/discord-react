import { Text } from 'discord-mana';
import { UserError, useSubmit } from '@/features/modals';
import { signWithSecurityKey } from '@/features/account/lib/webauthn';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

const sign = async (challenge: string) => {
  try {
    return await signWithSecurityKey(challenge);
  } catch {
    throw new UserError('An error occurred. Please try again.');
  }
};

export const MfaSecurityKey = ({ onAnswer, isReady: _isReady, ...step }: MfaStepProps) => {
  const method = step.challenge.methods.find(({ type }) => type === 'webauthn');

  const { submit, isPending, error } = useSubmit(async () => {
    await onAnswer({ type: 'webauthn', data: await sign(method?.challenge ?? '') });
  });

  return (
    <MfaStep
      {...step}
      action={{
        text: 'Authenticate with a passkey or security key',
        loading: isPending,
        onClick: () => void submit(),
      }}
    >
      {error && (
        <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
          {error}
        </Text>
      )}
    </MfaStep>
  );
};
