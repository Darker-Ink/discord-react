import { intl, t } from '@discord/i18n';
import type { APIBan } from 'discord-api-types/v10';
import { Modal, Text, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { getUserTag, type Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import styles from './BanDetailsModal.module.css';

interface BanDetailsModalProps extends ModalRenderProps {
  guildId: string;
  user: Person;
  reason: APIBan['reason'];
  canRevoke: boolean;
}

/** Why someone is banned, and a button to undo it. */
export const BanDetailsModal = ({ guildId, user, reason, canRevoke, ...props }: BanDetailsModalProps) => {
  const { onClose } = props;
  const { submit, isPending, error } = useSubmit(() => client.moderation.unban(guildId, user.id), onClose);

  const revokeAction: ModalAction = {
    text: intl.string(t.REVOKE_BAN),
    variant: 'critical-secondary',
    loading: isPending,
    onClick: () => void submit(),
  };

  return (
    <Modal
      {...props}
      title={getUserTag(user)}
      actions={[
        ...(canRevoke ? [revokeAction] : []),
        { text: intl.string(t.DONE), autoFocus: false, onClick: onClose },
      ]}
    >
      <Text variant="body-md/medium">{intl.string(t.BAN_REASON)}</Text>

      <Text className={styles.reason} variant="body-xs/medium" color="text-subtle">
        {reason || intl.string(t.NO_BAN_REASON)}
      </Text>

      {error && (
        <Text variant="body-sm/normal" color="text-feedback-critical" aria-live="assertive">
          {error}
        </Text>
      )}
    </Modal>
  );
};
