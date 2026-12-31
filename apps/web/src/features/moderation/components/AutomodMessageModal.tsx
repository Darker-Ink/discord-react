import { useState } from 'react';
import { TextArea, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';

const MAX_LENGTH = 300;

interface AutomodMessageModalProps extends ModalRenderProps {
  initialMessage?: string;
  onSave: (message: string) => unknown;
}

/** What members see when AutoMod blocks their message. */
export const AutomodMessageModal = ({ initialMessage = '', onSave, ...props }: AutomodMessageModalProps) => {
  const [message, setMessage] = useState(initialMessage);

  return (
    <FormModal
      {...props}
      title="Edit Custom Message"
      subtitle="Your custom message will be shown when AutoMod blocks a member's message. This is a chance to help members understand your server's guidelines!"
      submitText="Edit"
      onSubmit={() => onSave(message)}
    >
      <TextArea
        autoFocus
        aria-label="Custom message"
        placeholder="Enter your custom message"
        maxLength={MAX_LENGTH}
        value={message}
        onChange={setMessage}
      />
    </FormModal>
  );
};
