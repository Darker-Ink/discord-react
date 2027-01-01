import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { confirmations } from '@discord/settings';
import { Checkbox, Modal, Switch, type ModalRenderProps } from 'discord-mana';

interface NotSpamModalProps extends ModalRenderProps {
  /** Says whether they want Discord to get the message. */
  onConfirm: (shouldForward: boolean) => void;
}

export const NotSpamModal = ({ onConfirm, ...props }: NotSpamModalProps) => {
  const [shouldForward, setShouldForward] = useState(true);
  const [dontShowAgain, setDontShowAgain] = useState(true);

  const confirm = () => {
    if (dontShowAgain) {
      confirmations.set('markAsNotSpam', false);
    }

    onConfirm(shouldForward);
    props.onClose();
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.MESSAGE_REQUESTS_SPAM_HAM_MODAL_HEADER)}
      subtitle={intl.string(t.MESSAGE_REQUESTS_SPAM_HAM_MODAL_SUBHEADER)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: props.onClose },
        { text: intl.string(t.CONFIRM), onClick: confirm },
      ]}
      actionBarInput={
        <Checkbox
          labelType="secondary"
          label={intl.string(t.MESSAGE_REQUESTS_SPAM_HAM_OPT_OUT)}
          checked={dontShowAgain}
          onChange={setDontShowAgain}
        />
      }
    >
      <Switch
        label={intl.string(t.MESSAGE_REQUESTS_SPAM_HAM_TOGGLE)}
        checked={shouldForward}
        onChange={setShouldForward}
      />
    </Modal>
  );
};
