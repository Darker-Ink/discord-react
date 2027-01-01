import { intl, t } from '@discord-react/intl';
import { Modal, Text, TextButton, type ModalAction, type ModalRenderProps } from 'discord-mana';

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
    text: intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_BULK_ACCEPT_ACTION),
    variant: 'primary',
    onClick: closeAnd(() => onAnswerAll('APPROVED')),
  };

  return (
    <Modal
      {...modalProps}
      title={intl.formatToPlainString(t.GUILD_SETTINGS_MEMBER_VERIFICATION_EDIT_WARNING_TITLE, { count })}
      subtitle={
        canAcceptAll
          ? intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_REVIEW_WARNING_DESCRIPTION)
          : intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_BULK_REJECT_PENDING_JOIN_REQUESTS)
      }
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose },
        {
          text: intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_BULK_REJECT_ACTION),
          variant: 'critical-primary',
          onClick: closeAnd(() => onAnswerAll('REJECTED')),
        },
        ...(canAcceptAll ? [acceptAction] : []),
      ]}
    >
      <TextButton
        variant="primary"
        textVariant="body-md/normal"
        text={
          <Text variant="body-md/normal" color="text-link">
            {intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_APPLICATIONS_TITLE)}
          </Text>
        }
        onClick={closeAnd(onReview)}
      />
    </Modal>
  );
};
