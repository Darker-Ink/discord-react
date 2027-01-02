import type { Message } from '@discord/core';
import type { KeyboardEvent } from 'react';
import { focusEditor, startEditing } from '@/features/composer';
import { openDeleteMessage, openForward } from '@/features/message-modals';
import { getAbilities, type MessageAbilities } from '@/features/messages/lib/getAbilities';
import { copy, reply, togglePin } from '@/features/messages/lib/messageActions';
import { openReactionPicker } from '@/features/messages/lib/reactionPickerStore';
import { speak } from '@/shared/lib/speak';
import { client } from '@/shared/lib/client';
import { useMessageContext } from './useMessageContext';

const getModifiers = ({ altKey, ctrlKey, metaKey, shiftKey }: KeyboardEvent) => ({
  isPlain: !altKey && !ctrlKey && !metaKey && !shiftKey,
  isShift: shiftKey && !altKey && !ctrlKey && !metaKey,
  isAlt: altKey && !shiftKey && !ctrlKey && !metaKey,
  isCommand: (ctrlKey || metaKey) && !altKey && !shiftKey,
});

/** Does what a key is for. Returns false when it isn't for anything. */
const handleKey = (event: KeyboardEvent, message: Message, abilities: MessageAbilities) => {
  const { isPlain, isShift, isAlt, isCommand } = getModifiers(event);
  const isPlainOrShift = isPlain || isShift;

  switch (event.key.toLowerCase()) {
    case '+':
      return isPlainOrShift && abilities.canReact && (openReactionPicker(message.id), true);

    case 'escape':
      return isPlain && (focusEditor(message.channel_id), true);

    case 'backspace':
      return isPlain && abilities.canDelete && (void openDeleteMessage(message, { showShiftTip: false }), true);

    case 'c':
      return (
        isCommand &&
        event.currentTarget.ownerDocument.getSelection()?.isCollapsed !== false &&
        (copy(message.content), true)
      );

    case 'e':
      return isPlain && abilities.canEdit && (startEditing(message.channel_id, message.id), true);

    case 'p':
      return isPlainOrShift && abilities.canPin && (togglePin(message, event), true);

    case 'r':
      return isPlainOrShift && abilities.canReply && (reply(message, event), true);

    case 'f':
      return isPlainOrShift && abilities.canForward && (void openForward(message), true);

    case 's':
      return isPlain && message.content !== '' && (speak(message.content), true);

    case 'enter':
      return isAlt && !message.sendState && (void client.readStates.markUnread(message), true);

    default:
      return false;
  }
};

/** The keys that work while a message has the focus. */
export const useMessageKeys = (message: Message) => {
  const { viewer, channelAbilities } = useMessageContext();

  return (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    if (handleKey(event, message, getAbilities(message, channelAbilities, viewer.userId))) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
};
