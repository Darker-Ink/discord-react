import { useRef } from 'react';
import { intl, t } from '@discord/i18n';
import { Field, Modal, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { CodeField } from '@/shared/components/CodeField';

interface PhoneCodeStepProps extends ModalRenderProps {
  onSubmit: (code: string) => Promise<void>;
  onResend: () => Promise<unknown>;
}

/** Submits by itself once all digits are in. */
export const PhoneCodeStep = ({ onSubmit, onResend, ...props }: PhoneCodeStepProps) => {
  const code = useRef('');
  const verifying = useSubmit(() => onSubmit(code.current));
  const resending = useSubmit(onResend);

  const verify = (completeCode: string) => {
    code.current = completeCode;
    void verifying.submit();
  };

  return (
    <Modal
      {...props}
      size="sm"
      title={intl.string(t.PHONE_VERIFICATION_VERIFY_TITLE)}
      subtitle={intl.string(t.VERIFICATION_PHONE_DESCRIPTION)}
      actions={[
        {
          text: intl.string(t.RESEND_CODE),
          variant: 'secondary',
          loading: resending.isPending || verifying.isPending,
          onClick: () => void resending.submit(),
        },
      ]}
    >
      <Field
        label={intl.string(t.VERIFICATION_PHONE_TITLE)}
        hideLabel
        errorMessage={verifying.error ?? resending.error}
      >
        <CodeField
          aria-label={intl.string(t.VERIFICATION_PHONE_TITLE)}
          disabled={verifying.isPending}
          onComplete={verify}
        />
      </Field>
    </Modal>
  );
};
