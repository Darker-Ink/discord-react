import { useState } from 'react';
import { confirmations } from '@discord-react/settings';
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
      title="Confirm this isn't spam"
      subtitle="Are you sure this message isn't spam?"
      actions={[
        { text: 'Cancel', variant: 'secondary', onClick: props.onClose },
        { text: 'Confirm', onClick: confirm },
      ]}
      actionBarInput={
        <Checkbox
          labelType="secondary"
          label="Don't show this again"
          checked={dontShowAgain}
          onChange={setDontShowAgain}
        />
      }
    >
      <Switch
        label="Help improve our spam filter by forwarding this message to Discord"
        checked={shouldForward}
        onChange={setShouldForward}
      />
    </Modal>
  );
};
