import { intl, t } from '@discord/i18n';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';

interface StrangerModalProps extends ModalRenderProps {
  onConfirm: () => unknown;
}

interface StrangerQuestionProps extends StrangerModalProps {
  title: string;
  subtitle: string;
  confirmText: string;
}

/** Closes after the answer, also when it didn't work. Neither button has the focus, so that Enter doesn't confirm it. */
const StrangerQuestion = ({ confirmText, onConfirm, ...props }: StrangerQuestionProps) => {
  const { onClose } = props;
  const { submit, isPending } = useSubmit(onConfirm, onClose, onClose);

  return (
    <Modal
      {...props}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose },
        { text: confirmText, loading: isPending, onClick: () => void submit() },
      ]}
    />
  );
};

/** Before the first message to someone. */
export const MessageStrangerModal = (props: StrangerModalProps) => (
  <StrangerQuestion
    {...props}
    title={intl.string(t.MESSAGE_REQUEST_ACCEPT_CONFIRMATION_TITLE)}
    subtitle={intl.string(t.MESSAGE_REQUEST_ACCEPT_CONFIRMATION_BODY)}
    confirmText={intl.string(t.CONFIRM)}
  />
);

/** For friend requests. */
export const AcceptStrangerModal = (props: StrangerModalProps) => (
  <StrangerQuestion
    {...props}
    title={intl.string(t.FRIEND_REQUEST_ACCEPT_CONFIRMATION_MODAL_HEADER)}
    subtitle={intl.string(t.FRIEND_REQUEST_ACCEPT_CONFIRMATION_MODAL_BODY)}
    confirmText={intl.string(t.ACCEPT)}
  />
);
