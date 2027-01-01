import { useState, type ReactNode } from 'react';
import { intl, t } from '@discord-react/intl';
import { APIError } from '@discord-react/core';
import { Card, Text, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useSubmit } from '@/features/modals';
import { PasswordField } from '@/features/account/components/PasswordField';
import styles from './ConfirmPasswordModal.module.css';

export interface ConfirmPasswordModalProps extends ModalRenderProps {
  title: string;

  /** What's about to happen. */
  warning?: ReactNode;

  submitText?: string;
  submitVariant?: ModalAction['variant'];

  /** The modal closes when it's done, and shows what the server says when it fails. */
  onSubmit: (password: string) => unknown;
}

/** Asks for the password before something important. */
export const ConfirmPasswordModal = ({
  warning,
  submitText = intl.string(t.CONFIRM),
  onSubmit,
  ...props
}: ConfirmPasswordModalProps) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  // The last error stays until there's another one.
  const { submit, isPending } = useSubmit(
    () => onSubmit(password),
    props.onClose,
    (caught) => caught instanceof APIError && setError(caught.fields.password || caught.body.message || error),
  );

  return (
    <FormModalFrame
      {...props}
      form={{ submit, isPending }}
      submitText={submitText}
      canSubmit={password !== ''}
      disablesWhilePending
    >
      {warning && (
        <Card className={styles.warning} type={Card.Types.WARNING}>
          <Text variant="body-md/normal" color="currentColor">
            {warning}
          </Text>
        </Card>
      )}

      <div className={styles.field}>
        <PasswordField required autoFocus value={password} onChange={setPassword} />

        {error && (
          <Text className={styles.error} variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {error}
          </Text>
        )}
      </div>
    </FormModalFrame>
  );
};
