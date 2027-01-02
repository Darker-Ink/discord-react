import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { messages } from '@discord/settings';
import {
  AccessibilityPreferencesContext,
  AnnouncementsIcon,
  ArrowAngleLeftUpIcon,
  ArrowAngleRightUpIcon,
  BookmarkIcon,
  BookmarkOutlineIcon,
  ChatMarkUnreadIcon,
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
  MessageFlags,
  PinIcon,
  RetryIcon,
  ThreadIcon,
  TrashIcon,
  useMessageActions,
  useMessageHoverBar,
} from 'discord-mana';
import { useContext } from 'react';
import { useStore } from 'zustand';
import { startEditing } from '@/features/composer';
import { addBookmark, openForward, openPublish, removeBookmark } from '@/features/message-modals';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { useMessageThread } from '@/features/messages/hooks/useMessageThread';
import { useQuickReactions } from '@/features/messages/hooks/useQuickReactions';
import { useSavedState } from '@/features/messages/hooks/useSavedState';
import { useShiftKey } from '@/shared/hooks/useShiftKey';
import { getAbilities } from '@/features/messages/lib/getAbilities';
import {
  copy,
  remove,
  reply,
  retry,
  togglePin,
  toggleReaction,
  toReactionEmoji,
} from '@/features/messages/lib/messageActions';
import { ReactionLocation } from '@/features/messages/lib/reactionLocations';
import {
  closeReactionPicker,
  openReactionPicker,
  reactionPickerStore,
} from '@/features/messages/lib/reactionPickerStore';
import { openNewThread } from '@/features/threads/lib/threadPanels';
import { client } from '@/shared/lib/client';
import { getChannelLink } from '@/shared/lib/routes';
import { MessageMenu } from './MessageMenu';
import { ReactionPicker } from './ReactionPicker';

const QUICK_REACTIONS = 3;

/** For messages that couldn't be sent. */
export const UnsentToolbar = ({ message }: { message: Message }) => (
  <>
    <HoverBarButton label={intl.string(t.RETRY)} icon={RetryIcon} onClick={() => retry(message)} />
    <HoverBarButton label={intl.string(t.DELETE)} icon={TrashIcon} onClick={(event) => remove(message, event)} />
  </>
);

const CreateThreadButton = ({ message }: { message: Message }) => (
  <HoverBarButton
    label={intl.string(t.CREATE_THREAD)}
    icon={ThreadIcon}
    onClick={() => openNewThread(message.channel_id, message.id)}
  />
);

const BookmarkButton = ({ message }: { message: Message }) => {
  const { isBookmark, dueAt } = useSavedState(message);

  return (
    dueAt === null && (
      <HoverBarButton
        label={intl.string(isBookmark ? t.MESSAGE_BOOKMARKS_REMOVE : t.MESSAGE_BOOKMARKS_CREATE)}
        icon={isBookmark ? BookmarkIcon : BookmarkOutlineIcon}
        onClick={() => void (isBookmark ? removeBookmark(message) : addBookmark(message, 'message_toolbar'))}
      />
    )
  );
};

/** What's only there while shift is held. */
const ExtraButtons = ({ message }: { message: Message }) => {
  const { guildId, viewer, channelAbilities } = useMessageContext();
  const { id, channel_id: channelId, pinned } = message;

  const { canPin, canReply, canEdit, canForward, canStartThread } = getAbilities(
    message,
    channelAbilities,
    viewer.userId,
  );

  return (
    <>
      <HoverBarButton label={intl.string(t.COPY_ID_MESSAGE)} icon={IdIcon} onClick={() => copy(id)} />

      <HoverBarButton
        label={intl.string(t.COPY_LINK)}
        icon={LinkIcon}
        onClick={() => copy(getChannelLink(guildId, channelId, id))}
      />

      <HoverBarButton
        label={intl.string(t.MARK_UNREAD)}
        icon={ChatMarkUnreadIcon}
        onClick={() => void client.readStates.markUnread(message)}
      />

      <BookmarkButton message={message} />

      {canPin && (
        <HoverBarButton
          label={intl.string(pinned ? t.UNPIN_MESSAGE : t.PIN_MESSAGE)}
          icon={PinIcon}
          onClick={(event) => togglePin(message, event)}
        />
      )}

      {canStartThread && canForward && <CreateThreadButton message={message} />}

      {/* Otherwise there's only room for Edit. */}
      {canReply && canEdit && (
        <HoverBarButton
          label={intl.string(t.MESSAGE_ACTION_REPLY)}
          icon={ArrowAngleLeftUpIcon}
          onClick={(event) => reply(message, event)}
        />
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
  const hasQuickReactions = messages.use('quickReactions');
  const quickReactions = useQuickReactions(QUICK_REACTIONS);
  const isPickerOpen = useStore(reactionPickerStore, ({ messageId }) => messageId === message.id);
  const thread = useMessageThread(message);
  const { onOpenThread } = useMessageActions();
  const abilities = getAbilities(message, channelAbilities, viewer.userId);
  const { canReact, canReply, canEdit, canDelete, canForward, canPublish, canStartThread } = abilities;
  const isPublished = ((message.flags ?? 0) & MessageFlags.Crossposted) !== 0;
  const isExpanded = isShiftPressed && !keyboardModeEnabled && !hasOpenPopout;

  return (
    <>
      {isExpanded && <ExtraButtons message={message} />}

      {canReact && !isExpanded && hasQuickReactions && (
        <>
          <HoverBarQuickReactions
            emojis={quickReactions}
            onReact={(emoji) => toggleReaction(message, toReactionEmoji(emoji), { location: ReactionLocation.Toolbar })}
          />

          <HoverBarSeparator />
        </>
      )}

      {canReact && (
        <HoverBarAddReactionButton
          isOpen={isPickerOpen}
          onOpenChange={(isOpen) => (isOpen ? openReactionPicker(message.id) : closeReactionPicker())}
          renderEmojiPicker={({ closePopout }) => <ReactionPicker message={message} onClose={closePopout} />}
        />
      )}

      {canReply && !canEdit && <HoverBarReplyButton onClick={(event) => reply(message, event)} />}
      {canEdit && <HoverBarEditButton onClick={() => startEditing(message.channel_id, message.id)} />}

      {canForward && !isExpanded && (
        <HoverBarButton
          label={intl.string(t.MESSAGE_ACTION_FORWARD)}
          icon={ArrowAngleRightUpIcon}
          onClick={() => void openForward(message)}
        />
      )}

      {canStartThread && !canForward && <CreateThreadButton message={message} />}

      {thread && (
        <HoverBarButton
          label={intl.string(t.VIEW_THREAD)}
          icon={ThreadIcon}
          onClick={(event) => onOpenThread?.(thread.id, event)}
        />
      )}

      {canPublish && (
        <HoverBarButton
          label={intl.string(isPublished ? t.NEWS_CHANNEL_PUBLISHED : t.NEWS_CHANNEL_PUBLISH)}
          icon={AnnouncementsIcon}
          onClick={() => void openPublish(message)}
          disabled={isPublished}
        />
      )}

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
