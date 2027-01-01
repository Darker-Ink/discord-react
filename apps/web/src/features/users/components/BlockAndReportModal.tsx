import { intl, t } from '@discord/i18n';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { blockUser } from '@/features/users/lib/relationships';
import { getDisplayName, type Person } from '@/shared/lib/names';

interface BlockAndReportModalProps extends ModalRenderProps {
  user: Person;

  /** Opens the report. */
  onReport: () => void;
}

/** The short version, for people who message you out of nowhere. */
export const BlockAndReportModal = ({ user, onReport, ...props }: BlockAndReportModalProps) => {
  const { onClose } = props;

  // The modal closes without waiting. When it doesn't work, another one says so.
  const block = () => {
    void blockUser(user);
    void onClose();
  };

  const blockAndReport = () => {
    block();
    onReport();
  };

  return (
    <Modal
      {...props}
      title={intl.formatToPlainString(t.CONFIRM_USER_BLOCK_TITLE, { name: getDisplayName(user) })}
      subtitle={intl.string(t.INAPPROPRIATE_CONVERSATION_BLOCK_MODAL_DESCRIPTION)}
      actions={[
        {
          text: intl.string(t.INAPPROPRIATE_CONVERSATION_BLOCK_MODAL_BLOCK_AND_REPORT_BUTTON),
          variant: 'secondary',
          onClick: blockAndReport,
        },
        {
          text: intl.string(t.INAPPROPRIATE_CONVERSATION_BLOCK_MODAL_BLOCK_BUTTON),
          variant: 'primary',
          onClick: block,
        },
      ]}
    />
  );
};
