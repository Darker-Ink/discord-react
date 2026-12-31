import { ConfirmModal, Text, type APIMessage, type ModalRenderProps } from 'discord-mana';
import { getDestinationId, getDestinationName, type Destination } from '@/features/message-modals/lib/destinations';
import type { ForwardSelection } from '@/features/message-modals/lib/forward';
import { forwardModals } from '@/features/message-modals/lib/forwardModals';
import { DestinationIcon } from './DestinationIcon';
import styles from './ForwardFailedModal.module.css';

export interface ForwardFailedModalProps extends ModalRenderProps {
  message: APIMessage;

  /** The ones that didn't work. */
  destinations: Destination[];

  selection?: ForwardSelection;
}

export const ForwardFailedModal = ({ message, destinations, selection, ...props }: ForwardFailedModalProps) => {
  const retry = () => {
    void forwardModals.forward.open({ message, destinations, initialSelected: destinations, selection });
  };

  return (
    <ConfirmModal
      {...props}
      title="Forward Failed"
      subtitle={`The message could not be forwarded to the following ${destinations.length === 1 ? 'location' : 'locations'}:`}
      confirmText="Retry"
      variant="primary"
      onConfirm={retry}
    >
      <div className={styles.destinations}>
        {destinations.map((destination) => (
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
