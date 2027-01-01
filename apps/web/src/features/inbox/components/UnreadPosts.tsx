import { compareSnowflakes, isNewer, type Channel, type UnreadEntry } from '@discord/core';
import { useEffect } from 'react';
import { PostCard, useVisiblePosts } from '@/features/forums';
import { useActiveThreads } from '@/features/threads';
import { client } from '@/shared/lib/client';
import styles from './UnreadPosts.module.css';

interface UnreadPostsProps {
  entry: UnreadEntry;
  forum: Channel;
}

/** The posts since the user looked at a forum, the oldest first. */
export const UnreadPosts = ({ entry, forum }: UnreadPostsProps) => {
  const { all } = useActiveThreads({ guildId: entry.guildId ?? '', channelId: forum.id });

  const postIds = all
    .map(({ id }) => id)
    .filter((id) => isNewer(id, entry.lastReadId))
    .sort(compareSnowflakes);

  const isEmpty = postIds.length === 0 && !entry.isCollapsed;
  const postRef = useVisiblePosts(forum.id);

  useEffect(() => {
    if (isEmpty) {
      void client.inbox.dropUnread(entry);
    }
  }, [isEmpty, entry]);

  return (
    <ul className={styles.posts}>
      {postIds.map((id) => (
        <PostCard key={id} ref={postRef} forum={forum} postId={id} />
      ))}
    </ul>
  );
};
