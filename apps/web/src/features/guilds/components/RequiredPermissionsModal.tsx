import { intl, t } from '@discord/i18n';
import {
  CheckmarkLargeIcon,
  Modal,
  Text,
  getDiscordPermissions,
  usePermissionsI18n,
  type ModalRenderProps,
} from 'discord-mana';
import { PERMISSION_ORDER } from '@/features/guilds/lib/permissionOrder';
import styles from './RequiredPermissionsModal.module.css';

interface RequiredPermissionsModalProps extends ModalRenderProps {
  /** A command's `default_member_permissions`. */
  permissions: string;
}

/** What a member needs to use a command when nothing else is set for it. */
export const RequiredPermissionsModal = ({ permissions, ...modalProps }: RequiredPermissionsModalProps) => {
  const text = usePermissionsI18n();

  const required = getDiscordPermissions(text)
    .filter(({ flag }) => (BigInt(permissions) & flag) !== 0n)
    .sort((a, b) => PERMISSION_ORDER.indexOf(a.id) - PERMISSION_ORDER.indexOf(b.id));

  return (
    <Modal
      {...modalProps}
      aria-label={intl.string(t.INTEGRATIONS_APPLICATION_COMMAND_DEFAULT_MEMBER_PERMISSIONS_MODAL_ARIA_LABEL)}
      title={intl.string(t.INTEGRATIONS_APPLICATION_COMMAND_DEFAULT_MEMBER_PERMISSIONS_MODAL_HEADER)}
      actions={[{ text: intl.string(t.DONE), variant: 'primary', onClick: modalProps.onClose }]}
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
