import { Modal, Text, TextButton, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { pluralize } from '@/shared/lib/pluralize';

/** Discord only accepts all of them when there are few enough. */
const ACCEPT_LIMIT = 200;

interface PendingApplicationsModalProps extends ModalRenderProps {
  count: number;
  onAnswerAll: (answer: 'APPROVED' | 'REJECTED') => unknown;
  onReview?: () => void;
}

/** Shown when applications are turned off while some still wait for an answer. */
export const PendingApplicationsModal = ({
  count,
  onAnswerAll,
  onReview,
  ...modalProps
}: PendingApplicationsModalProps) => {
  const { onClose } = modalProps;
  const canAcceptAll = count <= ACCEPT_LIMIT;

  const closeAnd = (action?: () => unknown) => () => {
    onClose();
    action?.();
  };

  const acceptAction: ModalAction = {
    text: 'Accept All',
    variant: 'primary',
    onClick: closeAnd(() => onAnswerAll('APPROVED')),
  };

  return (
    <Modal
      {...modalProps}
      title={`You have ${pluralize(count, 'application')} pending review!`}
      subtitle={
        canAcceptAll
          ? 'Before you can disable Member Requirements, you have to either approve or reject all applications.'
          : 'Turning off manual applications will automatically reject all pending applications.'
      }
      actions={[
        { text: 'Cancel', variant: 'secondary', onClick: onClose },
        { text: 'Reject All', variant: 'critical-primary', onClick: closeAnd(() => onAnswerAll('REJECTED')) },
        ...(canAcceptAll ? [acceptAction] : []),
      ]}
    >
      <TextButton
        variant="primary"
        textVariant="body-md/normal"
        text={
          <Text variant="body-md/normal" color="text-link">
            Review Applications
          </Text>
        }
        onClick={closeAnd(onReview)}
      />
    </Modal>
  );
};
