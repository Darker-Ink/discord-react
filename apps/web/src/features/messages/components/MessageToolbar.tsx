import type { Message } from '@discord-react/core';
import {
  AccessibilityPreferencesContext,
  ArrowAngleLeftUpIcon,
  ChatMarkUnreadIcon,
  DEFAULT_QUICK_REACTIONS,
  HoverBarAddReactionButton,
  HoverBarButton,
  HoverBarDeleteButton,
  HoverBarEditButton,
  HoverBarMoreButton,
  HoverBarQuickReactions,
  HoverBarReplyButton,
  HoverBarSeparator,
  IdIcon,
  LinkIcon,
  PinIcon,
  RetryIcon,
  TrashIcon,
  useMessageHoverBar,
  type HoverBarEmoji,
  getUnicodeEmojiBySurrogates,
} from 'discord-mana';
import { useContext, useMemo } from 'react';
import { useStore } from 'zustand';
import { startEditing } from '@/features/composer';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { useShiftKey } from '@/features/messages/hooks/useShiftKey';
import { getAbilities } from '@/features/messages/lib/getAbilities';
import { copy, react, remove, reply, togglePin } from '@/features/messages/lib/messageActions';
import { client } from '@/shared/lib/client';
import { emojiUsageStore, getFrequentEmojis } from '@/shared/lib/emojiUsage';
import { getChannelLink } from '@/shared/lib/routes';
import { MessageMenu } from './MessageMenu';
import { ReactionPicker } from './ReactionPicker';

const QUICK_REACTIONS = 3;

/** The emojis the user picks the most, filled up with Discord's. */
const useQuickReactions = (): HoverBarEmoji[] => {
  const used = useStore(emojiUsageStore);

  return useMemo(() => {
    const frequent = getFrequentEmojis(used).map(({ id, name, animated }): HoverBarEmoji => {
      return id
        ? { id, name, animated }
        : { name: getUnicodeEmojiBySurrogates(name)?.names[0] ?? name, surrogates: name };
    });

    const others = DEFAULT_QUICK_REACTIONS.filter(({ name }) => !frequent.some((emoji) => emoji.name === name));

    return [...frequent, ...others].slice(0, QUICK_REACTIONS);
  }, [used]);
};

/** For messages that couldn't be sent. */
export const UnsentToolbar = ({ message }: { message: Message }) => (
  <>
    <HoverBarButton label="Retry" icon={RetryIcon} onClick={() => client.messages.retry(message)} />
    <HoverBarButton label="Delete" icon={TrashIcon} onClick={(event) => remove(message, event)} />
  </>
);

/** What's only there while shift is held. */
const ExtraButtons = ({ message }: { message: Message }) => {
  const { guildId, viewer, channelAbilities } = useMessageContext();
  const { id, channel_id: channelId, pinned } = message;
  const { canPin, canReply, canEdit } = getAbilities(message, channelAbilities, viewer.userId);

  return (
    <>
      <HoverBarButton label="Copy Message ID" icon={IdIcon} onClick={() => copy(id)} />

      <HoverBarButton
        label="Copy Message Link"
        icon={LinkIcon}
        onClick={() => copy(getChannelLink(guildId, channelId, id))}
      />

      <HoverBarButton
        label="Mark Unread"
        icon={ChatMarkUnreadIcon}
        onClick={() => void client.channels.markUnread(message)}
      />

      {canPin && (
        <HoverBarButton
          label={pinned ? 'Unpin Message' : 'Pin Message'}
          icon={PinIcon}
          onClick={(event) => togglePin(message, event)}
        />
      )}

      {/* Otherwise there's only room for Edit. */}
      {canReply && canEdit && (
        <HoverBarButton label="Reply" icon={ArrowAngleLeftUpIcon} onClick={(event) => reply(message, event)} />
      )}
    </>
  );
};

/** The buttons on the top right of a message while the mouse is on it. */
export const MessageToolbar = ({ message }: { message: Message }) => {
  const { viewer, channelAbilities } = useMessageContext();
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);
  const { hasOpenPopout } = useMessageHoverBar();
  const isShiftPressed = useShiftKey();
  const quickReactions = useQuickReactions();
  const { canReact, canReply, canEdit, canDelete } = getAbilities(message, channelAbilities, viewer.userId);
  const isExpanded = isShiftPressed && !keyboardModeEnabled && !hasOpenPopout;

  const onQuickReact = (emoji: HoverBarEmoji, type: 'add' | 'remove') => {
    const reaction = { id: emoji.id ?? null, name: emoji.surrogates ?? emoji.name, animated: emoji.animated };

    if (type === 'add') {
      react(message, reaction);
    } else {
      void client.messages.removeReaction(message, reaction);
    }
  };

  return (
    <>
      {isExpanded && <ExtraButtons message={message} />}

      {canReact && !isExpanded && (
        <>
          <HoverBarQuickReactions emojis={quickReactions} onReact={onQuickReact} />
          <HoverBarSeparator />
        </>
      )}

      {canReact && (
        <HoverBarAddReactionButton
          renderEmojiPicker={({ closePopout }) => <ReactionPicker message={message} onClose={closePopout} />}
        />
      )}

      {canReply && !canEdit && <HoverBarReplyButton onClick={(event) => reply(message, event)} />}
      {canEdit && <HoverBarEditButton onClick={() => startEditing(message.channel_id, message.id)} />}

      {isExpanded && canDelete ? (
        <HoverBarDeleteButton onClick={(event) => remove(message, event)} />
      ) : (
        <HoverBarMoreButton
          renderPopout={({ closePopout }) => <MessageMenu message={message} onClose={closePopout} />}
        />
      )}
    </>
  );
};
