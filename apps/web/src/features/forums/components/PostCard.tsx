import type { Channel, Message } from '@discord/core';
import {
  ForumLayout,
  ForumPost,
  ForumPostGridCard,
  type APIForumChannel,
  type APIForumPostThread,
  type APIMessage,
} from 'discord-mana';
import { memo, type MouseEvent, type Ref } from 'react';
import { ThreadMenu } from '@/features/channel-list';
import { useTypists } from '@/features/composer';
import { useThreadPanel } from '@/features/threads';
import { useForumOptions } from '@/features/forums/hooks/useForumOptions';
import { usePostReadState } from '@/features/forums/hooks/usePostReadState';
import { useThreadDetails } from '@/features/forums/hooks/useThreadDetails';
import { openPost } from '@/features/forums/lib/openPost';
import { useShownMessage } from '@/features/messages/hooks/useShownMessage';
import { getHiddenReason } from '@/features/messages/lib/getHiddenReason';
import { toggleReaction } from '@/features/messages/lib/messageActions';
import { ReactionLocation } from '@/features/messages/lib/reactionLocations';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useChannel } from '@/shared/hooks/useEntities';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';
import styles from './PostCard.module.css';
import { PostTyping } from './PostTyping';
import { PostTitle } from './PostTitle';

interface PostCardProps {
  forum: Channel;
  postId: string;

  /** Loads the post when it comes into view. */
  ref: Ref<HTMLLIElement>;

  /** Of a column in the gallery. */
  width?: number;

  /** What was searched, to mark it. */
  query?: string;
}

interface CardProps {
  forum: Channel;
  post: Channel;

  /** Null when it was deleted, missing while it loads. */
  message?: APIMessage | null;

  hiddenReason?: 'blocked' | 'ignored' | null;
  width?: number;
  query?: string;
  onReactionClick?: (emoji: { id: string | null; name: string | null; animated?: boolean }) => void;
}

const Card = ({ forum, post, message, hiddenReason, width, query = '', onReactionClick }: CardProps) => {
  const { layout, sortOrder } = useForumOptions(forum);
  const readState = usePostReadState(post);
  const thread = useThreadDetails(post);
  const panel = useThreadPanel(forum.id);
  const typists = useTypists(post);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <ThreadMenu thread={post} onClose={onClose} />
  ));

  const shared = {
    // The library has its own copies of Discord's types.
    thread: thread as unknown as APIForumPostThread,
    title: <PostTitle name={post.name ?? ''} query={query} />,
    parentChannel: forum as unknown as APIForumChannel,
    firstMessage: message,
    readState,
    isBlocked: hiddenReason === 'blocked',
    isIgnored: hiddenReason === 'ignored',
    isOpen: panel?.type === 'thread' && panel.threadId === post.id,
    onClick: (event: MouseEvent<HTMLElement>) => openPost(post, event),
    onContextMenu: (event: MouseEvent<HTMLElement>) => openContextMenu(event),
    onReactionClick,
  };

  return (
    <>
      {layout === ForumLayout.GRID ? (
        <ForumPostGridCard {...shared} width={width} />
      ) : (
        <ForumPost
          {...shared}
          sortOrder={sortOrder}
          containerWidth={width}
          typing={typists.length > 0 ? <PostTyping typists={typists} /> : undefined}
        />
      )}

      {contextMenu}
    </>
  );
};

const LoadedCard = ({ message, ...props }: Omit<CardProps, 'message'> & { message: Message }) => {
  const guildId = props.forum.guild_id ?? null;
  const shown = useShownMessage(message, guildId);
  const resolvers = useRowResolvers(message, guildId);
  const hiddenReason = useClientStore('relationships', (state) => getHiddenReason(state, message));

  return (
    <ResolversProvider resolvers={resolvers}>
      <Card
        {...props}
        message={shown}
        hiddenReason={hiddenReason}
        onReactionClick={({ id, name, animated }) =>
          toggleReaction(message, { id, name, animated }, { location: ReactionLocation.Forum })
        }
      />
    </ResolversProvider>
  );
};

/** A post in a forum, with the start of its first message. */
export const PostCard = memo(({ forum, postId, width, query, ref }: PostCardProps) => {
  const post = useChannel(postId);
  const message = useClientStore('messagePreviews', ({ first }) => first[postId]);
  const resolvers = useResolvers(forum.guild_id);

  if (!post) {
    return null;
  }

  return (
    <li ref={ref} className={styles.card} data-post-id={postId}>
      {message ? (
        <LoadedCard forum={forum} post={post} message={message} width={width} query={query} />
      ) : (
        <ResolversProvider resolvers={resolvers}>
          <Card forum={forum} post={post} message={message} width={width} query={query} />
        </ResolversProvider>
      )}
    </li>
  );
});

PostCard.displayName = 'PostCard';
