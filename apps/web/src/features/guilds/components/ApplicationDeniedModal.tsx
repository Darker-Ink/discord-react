import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import { Modal, Text, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './ApplicationDeniedModal.module.css';

interface ApplicationDeniedModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name'>;
  reason?: string | null;

  /** Already in the server, and waiting to be let in. */
  isMember?: boolean;

  /** Called once a new application can be sent. */
  onReapply?: () => void;
}

export const ApplicationDeniedModal = ({
  guild,
  reason,
  isMember = false,
  onReapply,
  ...modalProps
}: ApplicationDeniedModalProps) => {
  const { onClose } = modalProps;

  const { submit } = useSubmit(
    () => (isMember ? client.joining.withdrawRequest(guild.id) : client.joining.restartRequest(guild.id)),
    () => {
      onClose();
      onReapply?.();
    },

    // Discord says nothing when it fails.
    () => {},
  );

  return (
    <Modal
      {...modalProps}
      title={intl.formatToPlainString(t.MEMBER_VERIFICATION_APPLICATION_REJECTED_TITLE_WITH_GUILD_NAME, {
        guildName: guild.name,
      })}
      actions={[
        {
          text: intl.string(t.MEMBER_VERIFICATION_APPLICATION_REAPPLY),
          variant: 'secondary',
          onClick: () => void submit(),
        },
        { text: intl.string(t.OKAY), variant: 'critical-primary', onClick: onClose },
      ]}
    >
      {reason && (
        <Text variant="body-md/medium" color="text-default">
          <span className={styles.label}>{intl.string(t.MEMBER_VERIFICATION_APPLICATION_REJECTED_REASON)}</span>
          <span>{reason}</span>
        </Text>
      )}
    </Modal>
  );
};
