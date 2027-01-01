import { intl, t } from '@discord/i18n';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { blockUser } from '@/features/users/lib/relationships';
import { getDisplayName, type Person } from '@/shared/lib/names';

interface BlockAndReportModalProps extends ModalRenderProps {
  user: Person;

  /** Opens the report. It comes after the block. */
  onReport: () => void;
}

/** The short version, for people who message you out of nowhere. */
export const BlockAndReportModal = ({ user, onReport, ...props }: BlockAndReportModalProps) => {
  const { onClose } = props;
  const { submit, isPending, error } = useSubmit(() => blockUser(user), onClose);

  const blockAndReport = useSubmit(async () => {
    await blockUser(user);
    onReport();
  }, onClose);

  const message = error ?? blockAndReport.error;

  return (
    <Modal
      {...props}
      title={intl.formatToPlainString(t.CONFIRM_USER_BLOCK_TITLE, { name: getDisplayName(user) })}
      subtitle={intl.string(t.INAPPROPRIATE_CONVERSATION_BLOCK_MODAL_DESCRIPTION)}
      notice={message ? { message, type: 'critical', role: 'alert' } : undefined}
      actions={[
        {
          text: intl.string(t.INAPPROPRIATE_CONVERSATION_BLOCK_MODAL_BLOCK_AND_REPORT_BUTTON),
          variant: 'secondary',
          loading: blockAndReport.isPending,
          onClick: () => void blockAndReport.submit(),
        },
        {
          text: intl.string(t.INAPPROPRIATE_CONVERSATION_BLOCK_MODAL_BLOCK_BUTTON),
          variant: 'primary',
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
    />
  );
};
