import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { Stack, TextButton, TextInput, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { useResend } from '@/features/account/hooks/useResend';
import { EMAIL_PICTURE } from '@/features/account/lib/artwork';

export interface EmailCodeModalProps extends ModalRenderProps {
  title?: string;
  submitText?: string;
  submitVariant?: ModalAction['variant'];
  cancelText?: string | null;

  onSubmit: (code: string) => unknown;

  /** Sends another code. */
  onResend: () => Promise<unknown>;

  /** Closes the modal when it's left out. */
  onSuccess?: () => void;
}

/** Asks for the code that was just emailed. */
export const EmailCodeModal = ({
  title = intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_CONFIRM_TITLE_DESKTOP),
  submitText = intl.string(t.NEXT),
  onSubmit,
  onResend,
  onSuccess,
  ...props
}: EmailCodeModalProps) => {
  const [code, setCode] = useState('');
  const form = useFormSubmit(() => onSubmit(code.trim()), onSuccess ?? props.onClose);
  const { resend } = useResend(onResend, intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_CONFIRM_CODE_SENT));

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      graphic={EMAIL_PICTURE}
      title={title}
      subtitle={intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_CONFIRM_SUBTITLE)}
      submitText={submitText}
      disablesCancelWhilePending
    >
      <Stack gap={8}>
        <TextInput
          label={intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_CONFIRM_PROMPT)}
          autoComplete="one-time-code"
          autoFocus
          value={code}
          error={form.fieldErrors.code ?? form.error}
          onChange={setCode}
        />

        <TextButton
          textVariant="body-sm/normal"
          text={intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_CONFIRM_RESEND_V2)}
          onClick={() => void resend()}
        />
      </Stack>
    </FormModalFrame>
  );
};
