import type { APIGuild } from 'discord-api-types/v10';
import { Modal, Text, type ModalRenderProps } from 'discord-mana';
import { resetApplication } from '@/features/guilds/lib/actions';
import { useSubmit } from '@/features/modals';

interface ApplicationDeniedModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name'>;
  reason?: string | null;

  /** Called once a new application can be sent. */
  onReapply?: () => void;
}

export const ApplicationDeniedModal = ({ guild, reason, onReapply, ...modalProps }: ApplicationDeniedModalProps) => {
  const { onClose } = modalProps;

  const { submit, isPending, error } = useSubmit(
    () => resetApplication(guild.id),
    () => {
      onClose();
      onReapply?.();
    },
  );

  return (
    <Modal
      {...modalProps}
      size="sm"
      title={`Your application to join ${guild.name} has been denied.`}
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actions={[
        { text: 'Reapply', variant: 'secondary', loading: isPending, onClick: () => void submit() },
        { text: 'Okay', variant: 'critical-primary', onClick: onClose },
      ]}
    >
      {reason && (
        <Text variant="body-md/medium" color="text-default">
          Reason: {reason}
        </Text>
      )}
    </Modal>
  );
};
