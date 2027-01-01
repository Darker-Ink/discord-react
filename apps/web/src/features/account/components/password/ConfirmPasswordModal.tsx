import { useState, type ReactNode } from 'react';
import { Card, Text, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { PasswordField } from '@/features/account/components/PasswordField';
import styles from './ConfirmPasswordModal.module.css';

export interface ConfirmPasswordModalProps extends ModalRenderProps {
  title: string;

  /** What's about to happen. */
  warning?: ReactNode;

  submitText?: string;
  submitVariant?: ModalAction['variant'];

  /** The modal closes when it's done, and shows the error when it fails. */
  onSubmit: (password: string) => unknown;
}

/** Asks for the password before something important. */
export const ConfirmPasswordModal = ({
  warning,
  submitText = 'Confirm',
  onSubmit,
  ...props
}: ConfirmPasswordModalProps) => {
  const [password, setPassword] = useState('');
  const form = useFormSubmit(() => onSubmit(password), props.onClose);

  const error = form.fieldErrors.password ?? form.error;

  return (
    <FormModalFrame {...props} form={{ ...form, error: undefined }} submitText={submitText} canSubmit={password !== ''}>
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
