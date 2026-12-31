import { useRef } from 'react';
import { Field, Modal, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { CodeField } from '@/shared/components/CodeField';
import { useResend } from '@/features/account/hooks/useResend';

interface PhoneCodeStepProps extends ModalRenderProps {
  onSubmit: (code: string) => Promise<void>;
  onResend: () => Promise<unknown>;
}

/** Submits by itself once all digits are in. */
export const PhoneCodeStep = ({ onSubmit, onResend, ...props }: PhoneCodeStepProps) => {
  const code = useRef('');
  const { submit, isPending, error } = useSubmit(() => onSubmit(code.current));
  const { resend, isSending } = useResend(onResend, 'Verification code sent.');

  const verify = (completeCode: string) => {
    code.current = completeCode;
    void submit();
  };

  return (
    <Modal
      {...props}
      size="sm"
      title="Verify your phone number"
      subtitle="Enter the 6 digit code we sent to your phone."
      actions={[
        {
          text: 'Resend Code',
          variant: 'secondary',
          loading: isSending || isPending,
          onClick: () => void resend(),
        },
      ]}
    >
      <Field label="Verify Your Number" hideLabel errorMessage={error}>
        <CodeField aria-label="Verify Your Number" disabled={isPending} onComplete={verify} />
      </Field>
    </Modal>
  );
};
