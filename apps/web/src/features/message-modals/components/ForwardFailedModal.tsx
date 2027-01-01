import { intl, t } from '@discord/i18n';
import { ConfirmModal, Text, type APIMessage, type ModalRenderProps } from 'discord-mana';
import { getDestinationId, getDestinationName, type Destination } from '@/features/message-modals/lib/destinations';
import type { ForwardSelection } from '@/features/message-modals/lib/forward';
import { forwardModals } from '@/features/message-modals/lib/forwardModals';
import { DestinationIcon } from './DestinationIcon';
import styles from './ForwardFailedModal.module.css';

export interface ForwardFailedModalProps extends ModalRenderProps {
  message: APIMessage;

  /** The ones that didn't work. */
  failed: Destination[];

  selection?: ForwardSelection;

  /** What could be picked, for trying again. */
  destinations?: Destination[];
}

export const ForwardFailedModal = ({ message, failed, selection, destinations, ...props }: ForwardFailedModalProps) => {
  const retry = () => {
    void forwardModals.forward.open({ message, destinations, initialSelected: failed, selection });
  };

  return (
    <ConfirmModal
      {...props}
      title={intl.string(t.MESSAGE_FORWARD_FAILED)}
      subtitle={intl.format(t.MESSAGE_FORWARD_FAILED_BODY, { count: failed.length })}
      confirmText={intl.string(t.RETRY)}
      variant="primary"
      onConfirm={retry}
    >
      <div className={styles.destinations}>
        {failed.map((destination) => (
          <div key={getDestinationId(destination)} className={styles.destination}>
            <DestinationIcon destination={destination} />

            <Text variant="body-md/medium" color="text-strong" lineClamp={1}>
              {getDestinationName(destination)}
            </Text>
          </div>
        ))}
      </div>
    </ConfirmModal>
  );
};
