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
      title={`Block ${getDisplayName(user)}?`}
      subtitle="They won't be able to message you. If you feel their actions could harm someone, please submit a report to Discord."
      notice={message ? { message, type: 'critical', role: 'alert' } : undefined}
      actions={[
        {
          text: 'Block and report',
          variant: 'secondary',
          loading: blockAndReport.isPending,
          onClick: () => void blockAndReport.submit(),
        },
        { text: 'Block', variant: 'primary', loading: isPending, onClick: () => void submit() },
      ]}
    />
  );
};
