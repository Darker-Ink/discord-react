import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { TextArea, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';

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
      title={intl.string(t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_MODAL_TITLE)}
      subtitle={intl.string(t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_MODAL_DESCRIPTION)}
      submitText={intl.string(t.EDIT)}
      onSubmit={() => onSave(message)}
    >
      <TextArea
        autoFocus
        aria-label={intl.string(t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_MODAL_CUSTOM_MESSAGE_PLACEHOLDER)}
        placeholder={intl.string(t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_MODAL_CUSTOM_MESSAGE_PLACEHOLDER)}
        maxLength={MaxLength.AutoModMessage}
        value={message}
        onChange={setMessage}
      />
    </FormModal>
  );
};
