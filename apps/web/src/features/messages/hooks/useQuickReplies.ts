import type { Message } from '@discord/core';
import { useRenderWindow } from 'discord-mana';
import { composerStore, startEditing, stopEditing, stopReply } from '@/features/composer';
import { getAbilities, type ChannelAbilities } from '@/features/messages/lib/getAbilities';
import { reply } from '@/features/messages/lib/messageActions';
import { getMessageElement } from '@/features/messages/lib/messageElements';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';
import type { useJump } from './useJump';

const FIELDS = 'input, textarea, [contenteditable="true"]';

interface QuickRepliesOptions {
  channelId: string;
  messages: Message[];
  abilities: ChannelAbilities;
  viewerId: string;
  jumpTo: ReturnType<typeof useJump>['jumpTo'];
}

/** Keys in other fields, or in the input of another channel on the screen, aren't for this one. */
const isForChannel = (event: KeyboardEvent, channelId: string) => {
  const field = (event.target as Element).closest(FIELDS);
  const composer = field?.closest<HTMLElement>('[data-composer]');

  if (composer) {
    return composer.dataset.composer === channelId;
  }

  return !field || (composerStore.getState().editing?.channelId === channelId && field.closest('li') !== null);
};

/** Picks the message to reply to, or one of the user's own to edit, with the keyboard. Discord doesn't have this. */
export const useQuickReplies = ({ channelId, messages, abilities, viewerId, jumpTo }: QuickRepliesOptions) => {
  const view = useRenderWindow();

  const show = ({ id }: Message) => {
    const element = getMessageElement(view.document, channelId, id);

    if (element) {
      element.scrollIntoView({ block: 'nearest' });
    } else {
      jumpTo(id, { isQuiet: true });
    }
  };

  const createStep = (
    action: 'canReply' | 'canEdit',
    getCurrentId: () => string | undefined,
    pick: (message: Message) => void,
    stop: () => void,
  ) => {
    return (event: KeyboardEvent, step: number) => {
      if (!isForChannel(event, channelId)) {
        return false;
      }

      const choices = messages.filter((message) => getAbilities(message, abilities, viewerId)[action]);
      const currentId = getCurrentId();
      const index = choices.findIndex(({ id }) => id === currentId);
      const next = choices[(index < 0 ? choices.length : index) + step];

      if (next) {
        pick(next);
        show(next);
      } else if (step > 0 && currentId) {
        stop();
      }
    };
  };

  const stepReply = createStep(
    'canReply',
    () => composerStore.getState().replies[channelId]?.messageId,
    (message) => reply(message, { shiftKey: false }),
    () => stopReply(channelId),
  );

  const stepEdit = createStep(
    'canEdit',
    () => composerStore.getState().editing?.messageId,
    ({ id }) => startEditing(channelId, id),
    stopEditing,
  );

  useShortcutTarget('replyUp', (event) => stepReply(event, -1));
  useShortcutTarget('replyDown', (event) => stepReply(event, 1));
  useShortcutTarget('editUp', (event) => stepEdit(event, -1));
  useShortcutTarget('editDown', (event) => stepEdit(event, 1));
};
