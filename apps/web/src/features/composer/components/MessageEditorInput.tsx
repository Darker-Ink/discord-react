import { APIError, ErrorCode, MessageFlags, type Channel, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer } from 'discord-mana';
import { stopEditing } from '@/features/composer/lib/composerStore';
import { openDeleteMessage, openEditPublished } from '@/features/message-modals';
import { client } from '@/shared/lib/client';
import { EditInput } from './EditInput';

interface MessageEditorInputProps {
  channel: Channel;
  message: Message;
}

const isBlocked = (error: unknown) => error instanceof APIError && error.code === ErrorCode.AutomodMessageBlocked;

/** Whether something is left when the text is gone. */
const hasMoreThanText = ({ attachments, sticker_items: stickers = [], components = [] }: Message) => {
  return attachments.length + stickers.length + components.length > 0;
};

export const MessageEditorInput = ({ channel, message }: MessageEditorInputProps) => {
  const save = async (content: string) => {
    if (content === '' && !hasMoreThanText(message)) {
      void openDeleteMessage(message, { showShiftTip: false });

      return false;
    }

    if (content === message.content) {
      stopEditing();

      return true;
    }

    if (message.flags && message.flags & MessageFlags.Crossposted) {
      void openEditPublished(message, content);
      stopEditing();

      return true;
    }

    // The new text is lost when it fails. Discord does it like this, and only tells screen readers.
    try {
      await client.messages.edit(message, content);
      AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_MESSAGE_EDITED));
    } catch (error) {
      AccessibilityAnnouncer.announce(
        intl.string(
          isBlocked(error)
            ? t.A11Y_ANNOUNCEMENT_MESSAGE_EDITED_AUTOMOD_BLOCKED
            : t.A11Y_ANNOUNCEMENT_MESSAGE_EDITED_FAILED,
        ),
      );
    }

    stopEditing();

    return true;
  };

  return <EditInput channel={channel} initialText={message.content} onCancel={stopEditing} onSave={save} />;
};
