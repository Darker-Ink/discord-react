import { MaxCount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Modal, Text, type ModalAction, type ModalRenderProps } from 'discord-mana';
import styles from './PendingApplicationsModal.module.css';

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
  const canAcceptAll = count <= MaxCount.AcceptedJoinRequests;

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
      <Clickable className={styles.review} onClick={closeAnd(onReview)}>
        <Text variant="body-md/normal" color="text-link">
          {intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_APPLICATIONS_TITLE)}
        </Text>
      </Clickable>
    </Modal>
  );
};
