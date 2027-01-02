import { isMentioned, type Message } from '@discord/core';
import {
  isSystemMessage,
  Message as MessageView,
  MessageListItem,
  renderEmbedMarkdown,
  renderMessageMarkdown,
  useListItem,
  type MessageActions,
  type MessageProps,
  type APIAttachment,
} from 'discord-mana';
import { memo, useMemo, useState, type MouseEvent } from 'react';
import { useStore } from 'zustand';
import { composerStore, MessageEditor } from '@/features/composer';
import { UserError } from '@/features/modals';
import { openEditAttachment, openJoinForPoll, openPollVotes, openRemoveAttachment } from '@/features/message-modals';
import { useMessageKeys } from '@/features/messages/hooks/useMessageKeys';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';
import { useShownMessage } from '@/features/messages/hooks/useShownMessage';
import { describeCommandError, describeInteractionError } from '@/features/messages/lib/describeInteractionError';
import { askBeforeJump } from '@/features/messages/lib/askBeforeJump';
import { getAbilities } from '@/features/messages/lib/getAbilities';
import { getMenuTarget, type MenuTarget } from '@/features/messages/lib/getMenuTarget';
import { isAutomodAlert } from '@/features/messages/lib/readAutomodAlert';
import { isAutomodNotification } from '@/features/messages/lib/readAutomodNotification';
import { suppressEmbeds, toggleReaction } from '@/features/messages/lib/messageActions';
import { vote } from '@/features/messages/lib/pollVotes';
import { ReactionLocation } from '@/features/messages/lib/reactionLocations';
import { ListenInvite } from '@/features/spotify';
import { UserMenu } from '@/features/user-menu';
import { useJoinCall } from '@/features/direct-calls';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { client } from '@/shared/lib/client';
import { AddReactionButton } from './AddReactionButton';
import { AutomodAlert } from './AutomodAlert';
import { AutomodNotification } from './AutomodNotification';
import { AutomodNotice } from './AutomodNotice';
import { LobbyName } from './LobbyName';
import { MessageMenu } from './MessageMenu';
import styles from './MessageRow.module.css';
import { MessageToolbar, UnsentToolbar } from './MessageToolbar';
import { LinkedRoleBadge } from '@/features/linked-roles';
import { NewMemberBadge } from './NewMemberBadge';
import { ReactionPill } from './ReactionPill';
import { UploadProgress } from './UploadProgress';

interface MessageRowProps {
  message: Message;
  isGroupStart: boolean;

  /** Highlights it for a moment, every time this changes. */
  flashKey?: number;
}

const renderToolbar = (message: Message) => {
  if (message.sendState) {
    return message.sendState === 'failed' ? <UnsentToolbar message={message} /> : undefined;
  }

  return <MessageToolbar message={message} />;
};

const renderAccessories = (message: Message) => {
  const isUploading = message.upload && !message.blockedByAutomod;

  // Without it, the message shows its own poll there.
  if (!isUploading && !message.activity) {
    return undefined;
  }

  return (
    <>
      {isUploading && <UploadProgress message={message} />}
      {message.activity && <ListenInvite message={message} />}
    </>
  );
};

/** What's drawn in place of the text. */
const renderBody = (message: Message, isEditing: boolean) => {
  if (isEditing) {
    return <MessageEditor message={message} />;
  }

  if (isAutomodNotification(message)) {
    return <AutomodNotification message={message} />;
  }

  return isAutomodAlert(message) ? <AutomodAlert message={message} /> : undefined;
};

/** One message in the list, with everything that can be done with it. */
export const MessageRow = memo(({ message, isGroupStart, flashKey }: MessageRowProps) => {
  const { guildId, viewer, posterId, channelAbilities, isPage, jumpTo } = useMessageContext();
  const { isVisitor } = channelAbilities;
  const { id, channel_id: channelId, sendState, message_reference: reference } = message;

  // Its reactions are below it, next to what can be done with the post.
  const isPost = posterId !== null && id === channelId;

  const shown = useShownMessage(message, guildId);
  const resolvers = useRowResolvers(message, guildId, channelAbilities.canSend);
  const abilities = getAbilities(message, channelAbilities, viewer.userId);

  const attachmentActions = useMemo(
    () =>
      abilities.canChangeAttachments
        ? {
            onEdit: (attachment: APIAttachment) => void openEditAttachment(message, attachment),
            onRemove: (attachment: APIAttachment) => void openRemoveAttachment(message, attachment),
          }
        : undefined,
    [abilities.canChangeAttachments, message],
  );

  const isEditing = useStore(composerStore, ({ editing }) => {
    return editing?.channelId === channelId && editing.messageId === id;
  });

  const isReplying = useStore(composerStore, ({ replies }) => replies[channelId]?.messageId === id);

  const [menuTarget, setMenuTarget] = useState<MenuTarget>();

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => {
    return menuTarget?.userId ? (
      <UserMenu userId={menuTarget.userId} guildId={guildId} channelId={channelId} onClose={onClose} />
    ) : (
      <MessageMenu message={message} target={menuTarget} onClose={onClose} />
    );
  });

  const onContextMenu = (event: MouseEvent<HTMLLIElement>) => {
    // Clicks in popouts that were opened from the message arrive here too.
    const target = event.target as Element;

    if (event.currentTarget.contains(target) && !isEditing) {
      setMenuTarget(getMenuTarget(target));
      openContextMenu(event);
    }
  };

  const onClick = (event: MouseEvent<HTMLLIElement>) => {
    if (event.altKey && !sendState && event.currentTarget.contains(event.target as Element)) {
      event.preventDefault();
      void client.readStates.markUnread(message);
    }
  };

  const openReplied = () => {
    const jump = () => jumpTo(reference!.message_id!, { returnId: id });

    if (message.referenced_message) {
      askBeforeJump(message.referenced_message, jump);
    } else {
      jump();
    }
  };

  const onInteraction: MessageProps['onInteraction'] = async ({ data }) => {
    try {
      await client.interactions.sendComponent(message, guildId ?? undefined, data);
    } catch (error) {
      throw new UserError(describeInteractionError(error, message.application?.name));
    }
  };

  const { role: _, ...itemProps } = useListItem(id);
  const onKeyDown = useMessageKeys(message);

  const onJoinCall = useJoinCall(message);

  const actions = useMemo(
    (): Partial<MessageActions> => ({
      onJoinCall,
      onDismissMessage: () => client.messages.discard(message),
      onWave: ({ id: stickerId }) => client.messages.greet(channelId, stickerId, message),

      onPollVote: (_shown, answerIds) => {
        return isVisitor
          ? openJoinForPoll(guildId, answerIds.length > 0 ? 'vote' : 'unvote')
          : vote(message, answerIds);
      },

      onShowPollVotes: (shown, answerId) => {
        void (isVisitor ? openJoinForPoll(guildId, 'votes') : openPollVotes(shown, answerId));
      },
    }),
    [channelId, guildId, isVisitor, message, onJoinCall],
  );

  return (
    <>
      <MessageListItem message={message} onClick={onClick} onContextMenu={onContextMenu}>
        <MessageView
          message={isPost ? { ...shown, reactions: [] } : shown}
          isOriginalPoster={posterId === message.author.id}
          focusProps={{ ...itemProps, onKeyDown }}
          resolvers={resolvers}
          actions={actions}
          renderMarkdown={renderMessageMarkdown}
          renderEmbedMarkdown={renderEmbedMarkdown}
          isGroupStart={isGroupStart}
          contentOnly={isPage}
          mentioned={isMentioned(message, viewer)}
          sendState={sendState}
          interactionError={message.sendError && describeCommandError(message.sendError)}
          accessories={renderAccessories(message)}
          automodNotice={message.blockedByAutomod && <AutomodNotice message={message} />}
          currentUserId={viewer.userId}
          authorBadge={
            <>
              {message.lobby_member && <LobbyName message={message} />}
              <NewMemberBadge user={message.author} guildId={guildId ?? null} />
              <LinkedRoleBadge user={message.author} channelId={channelId} />
            </>
          }
          selected={isEditing || contextMenu !== null}
          replying={isReplying}
          hoverBar={isEditing ? undefined : renderToolbar(message)}
          onInteraction={onInteraction}
          onReactionClick={(emoji, { burst }) => {
            toggleReaction(message, emoji, { isBurst: burst, location: ReactionLocation.Inline });
          }}
          areReactionsReadOnly={!channelAbilities.canUseReactions && !isVisitor}
          renderReaction={(reaction, pill) => (
            <ReactionPill message={message} reaction={reaction}>
              {pill}
            </ReactionPill>
          )}
          addReactionButton={abilities.canReact ? <AddReactionButton message={message} /> : undefined}
          onSuppressEmbeds={abilities.canSuppressEmbeds ? (event) => suppressEmbeds(message, event) : undefined}
          attachmentActions={attachmentActions}
          onClickReply={reference?.message_id && !isSystemMessage(message) ? openReplied : undefined}
        >
          {renderBody(message, isEditing)}
        </MessageView>

        {flashKey !== undefined && <span key={flashKey} className={styles.flash} aria-hidden />}
      </MessageListItem>

      {contextMenu}
    </>
  );
});

MessageRow.displayName = 'MessageRow';
