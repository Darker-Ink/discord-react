import { intl, t } from '@discord-react/intl';
import type { APIGuild } from 'discord-api-types/v10';
import { Modal, Text, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface ApplicationDeniedModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name'>;
  reason?: string | null;

  /** Called once a new application can be sent. */
  onReapply?: () => void;
}

export const ApplicationDeniedModal = ({ guild, reason, onReapply, ...modalProps }: ApplicationDeniedModalProps) => {
  const { onClose } = modalProps;

  const { submit, isPending, error } = useSubmit(
    () => client.joining.restartRequest(guild.id),
    () => {
      onClose();
      onReapply?.();
    },
  );

  return (
    <Modal
      {...modalProps}
      size="sm"
      title={intl.formatToPlainString(t.MEMBER_VERIFICATION_APPLICATION_REJECTED_TITLE_WITH_GUILD_NAME, {
        guildName: guild.name,
      })}
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actions={[
        {
          text: intl.string(t.MEMBER_VERIFICATION_APPLICATION_REAPPLY),
          variant: 'secondary',
          loading: isPending,
          onClick: () => void submit(),
        },
        { text: intl.string(t.OKAY), variant: 'critical-primary', onClick: onClose },
      ]}
    >
      {reason && (
        <Text variant="body-md/medium" color="text-default">
          {intl.string(t.MEMBER_VERIFICATION_APPLICATION_REJECTED_REASON)} {reason}
        </Text>
      )}
    </Modal>
  );
};
