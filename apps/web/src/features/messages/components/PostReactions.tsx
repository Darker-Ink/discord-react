import type { Channel, Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  getDefaultReactionEmoji,
  getMessageReactions,
  Reaction,
  Reactions,
  ReactionType,
  type APIForumChannel,
  type APIMessage,
  type APIReactionEmoji,
} from 'discord-mana';
import { openReactions } from '@/features/message-modals';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { toggleReaction } from '@/features/messages/lib/messageActions';
import { ReactionLocation } from '@/features/messages/lib/reactionLocations';
import { useChannel } from '@/shared/hooks/useEntities';
import { AddReactionButton } from './AddReactionButton';
import styles from './PostReactions.module.css';
import { ReactionPill } from './ReactionPill';

interface PostReactionsProps {
  post: Channel;

  /** What the post starts with. */
  message: Message;

  /** How many reactions there's room for. */
  max: number;
}

/** The reactions of a post, or the one that its forum suggests. */
export const PostReactions = ({ post, message, max }: PostReactionsProps) => {
  const { channelAbilities } = useMessageContext();
  const { canAddReactions, canUseReactions } = channelAbilities;
  const forum = useChannel(post.parent_id);
  const suggested = getDefaultReactionEmoji(forum as unknown as APIForumChannel | undefined);
  const reactions = (message.reactions ?? []) as unknown as APIMessage['reactions'];
  const hasReactions = getMessageReactions(reactions ?? []).length > 0;

  const toggle = (emoji: APIReactionEmoji, { burst = false } = {}) => {
    toggleReaction(message, emoji, { isBurst: burst, location: ReactionLocation.Forum });
  };

  return (
    <div className={styles.reactions}>
      {!hasReactions && canAddReactions && suggested && (
        <div className={styles.suggested}>
          <Reaction
            reaction={{
              emoji: suggested,
              count: 0,
              burstCount: 0,
              me: false,
              meBurst: false,
              type: ReactionType.NORMAL,
            }}
            hideCount
            useChatFontScaling={false}
            readOnly={!canUseReactions}
            onReactionClick={toggle}
          />
        </div>
      )}

      <Reactions
        message={{ id: message.id, reactions }}
        className={styles.list}
        useChatFontScaling={false}
        max={max}
        readOnly={!canUseReactions}
        onReactionClick={toggle}
        onShowAll={() => void openReactions(message)}
        renderReaction={(reaction, pill) => (
          <ReactionPill message={message} reaction={reaction}>
            {pill}
          </ReactionPill>
        )}
      />

      {canAddReactions && (
        <AddReactionButton
          message={message}
          position="right"
          className={clsx(styles.add, !hasReactions && styles.withText)}
          text={hasReactions ? undefined : intl.string(t.FORUM_REACT_TO_POST)}
        />
      )}
    </div>
  );
};
