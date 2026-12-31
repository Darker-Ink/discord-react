import { useState, type ReactNode } from 'react';
import { Card, Stack, Text, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { PasswordField } from '@/features/account/components/form/PasswordField';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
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

  return (
    <AccountFormModal
      {...props}
      form={{ ...form, error: undefined }}
      submitText={submitText}
      canSubmit={password !== ''}
    >
      <Stack gap={20}>
        {warning && (
          <Card className={styles.warning} type={Card.Types.WARNING}>
            <Text variant="body-md/normal" color="currentColor">
              {warning}
            </Text>
          </Card>
        )}

        <PasswordField
          required
          autoFocus
          value={password}
          error={form.fieldErrors.password ?? form.error}
          onChange={setPassword}
        />
      </Stack>
    </AccountFormModal>
  );
};
