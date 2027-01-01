import { intl, t } from '@discord-react/intl';
import { UserError, useSubmit } from '@/features/modals';
import { signWithSecurityKey } from '@/shared/lib/webauthn';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

export const MfaSecurityKey = ({ onAnswer, isReady: _isReady, ...step }: MfaStepProps) => {
  const method = step.challenge.methods.find(({ type }) => type === 'webauthn');

  const { submit, isPending, error } = useSubmit(async () => {
    try {
      await onAnswer({ type: 'webauthn', data: await signWithSecurityKey(method?.challenge ?? '') });
    } catch {
      throw new UserError(intl.string(t.MFA_V2_WEBAUTHN_GENERIC_ERROR));
    }
  });

  return (
    <MfaStep
      {...step}
      action={{
        text: intl.string(t.MFA_V2_WEBAUTHN_CTA),
        loading: isPending,
        onClick: () => void submit(),
      }}
      error={error}
    />
  );
};
