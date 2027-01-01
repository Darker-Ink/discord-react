import { intl, t } from '@discord/i18n';
import { Modal, Text, type ModalRenderProps } from 'discord-mana';
import styles from './EditApplicationModal.module.css';
import { ReviewApplicationsLink } from './ReviewApplicationsLink';

interface EditApplicationModalProps extends ModalRenderProps {
  /** How many wait for an answer. */
  count: number;

  onConfirm: () => void;
  onReview?: () => void;
}

/** Shown before the questions change while people wait who answered the old ones. */
export const EditApplicationModal = ({ count, onConfirm, onReview, ...modalProps }: EditApplicationModalProps) => {
  const { onClose } = modalProps;

  const closeAnd = (action?: () => void) => () => {
    onClose();
    action?.();
  };

  return (
    <Modal
      {...modalProps}
      title={intl.formatToPlainString(t.GUILD_SETTINGS_MEMBER_VERIFICATION_EDIT_WARNING_TITLE, { count })}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose },
        {
          text: intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_CONTINUE_EDITING),
          variant: 'primary',
          onClick: closeAnd(onConfirm),
        },
      ]}
    >
      <Text className={styles.text} variant="body-sm/normal" color="text-default">
        {intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_EDIT_WARNING_DESCRIPTIONG)}
      </Text>

      <ReviewApplicationsLink textVariant="body-sm/normal" onClick={closeAnd(onReview)} />
    </Modal>
  );
};
