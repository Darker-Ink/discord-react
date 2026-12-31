import { MobilePhoneIcon, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { IconTile } from '@/features/account/components/security/IconTile';
import type { AccountUser } from '@/features/account/lib/types';
import styles from './EditPhoneModal.module.css';

export interface EditPhoneModalProps extends ModalRenderProps {
  user: AccountUser;

  /** Opens the modal to add another number. */
  onEdit: () => void;

  onRemove: () => void;
}

export const EditPhoneModal = ({ user, onEdit, onRemove, ...props }: EditPhoneModalProps) => {
  const closeThen = (next: () => void) => () => {
    props.onClose();
    next();
  };

  // An account needs a way to log in, so the number can only go when there's an email.
  const canRemove = Boolean(user.email);

  return (
    <Modal
      {...props}
      title="Edit your phone number"
      actions={[
        ...(canRemove
          ? [{ text: 'Remove', variant: 'critical-secondary', onClick: closeThen(onRemove) } as const]
          : []),
        { text: 'Edit', variant: 'primary', onClick: closeThen(onEdit) },
      ]}
    >
      <div className={styles.phone}>
        <IconTile icon={MobilePhoneIcon} />

        <Text variant="body-md/normal">
          Your current phone number is
          <br />
          {user.phone}
        </Text>
      </div>
    </Modal>
  );
};
