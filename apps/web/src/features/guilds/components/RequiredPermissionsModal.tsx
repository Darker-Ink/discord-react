import {
  CheckmarkLargeIcon,
  Modal,
  Text,
  getDiscordPermissions,
  usePermissionsI18n,
  type ModalRenderProps,
} from 'discord-mana';
import styles from './RequiredPermissionsModal.module.css';

interface RequiredPermissionsModalProps extends ModalRenderProps {
  /** A command's `default_member_permissions`. */
  permissions: string;
}

/** What a member needs to use a command when nothing else is set for it. */
export const RequiredPermissionsModal = ({ permissions, ...modalProps }: RequiredPermissionsModalProps) => {
  const text = usePermissionsI18n();
  const required = getDiscordPermissions(text).filter(({ flag }) => (BigInt(permissions) & flag) !== 0n);

  return (
    <Modal
      {...modalProps}
      title="Required Permissions"
      actions={[{ text: 'Done', variant: 'primary', onClick: modalProps.onClose }]}
    >
      <ul className={styles.permissions}>
        {required.map(({ id, title }) => (
          <li key={id} className={styles.permission}>
            <CheckmarkLargeIcon size="xs" color="var(--status-positive)" />
            <Text variant="body-sm/normal">{title}</Text>
          </li>
        ))}
      </ul>
    </Modal>
  );
};
