import { intl, t } from '@discord/i18n';
import { MobilePhoneIcon, Modal, Text, type ModalRenderProps } from 'discord-mana';
import type { AccountUser } from '@/features/account/lib/types';
import styles from './EditPhoneModal.module.css';
import { IconTile } from './IconTile';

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
      title={intl.string(t.PHONE_VERIFICATION_EDIT_TITLE)}
      actions={[
        ...(canRemove
          ? [{ text: intl.string(t.REMOVE), variant: 'critical-secondary', onClick: closeThen(onRemove) } as const]
          : []),
        { text: intl.string(t.EDIT), variant: 'primary', onClick: closeThen(onEdit) },
      ]}
    >
      <div className={styles.phone}>
        <IconTile icon={MobilePhoneIcon} />

        <Text className={styles.number} variant="body-md/normal">
          {intl.format(t.PHONE_VERIFICATION_YOUR_CURRENT_PHONE, { phone: user.phone ?? '' })}
        </Text>
      </div>
    </Modal>
  );
};
