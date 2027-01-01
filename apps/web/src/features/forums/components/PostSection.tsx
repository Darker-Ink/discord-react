import type { Channel } from '@discord-react/core';
import { ForumLayout, getForumGridColumns } from 'discord-mana';
import type { Ref } from 'react';
import { useForumOptions } from '@/features/forums/hooks/useForumOptions';
import { PostCard } from './PostCard';
import styles from './PostSection.module.css';

interface PostSectionProps {
  forum: Channel;
  postIds: string[];

  /** Of the whole list. */
  width: number;

  postRef: Ref<HTMLLIElement>;

  /** What was searched, to mark it. */
  query?: string;
}

/** Posts below each other, or in the columns of the gallery. */
export const PostSection = ({ forum, postIds, width, postRef, query }: PostSectionProps) => {
  const isGallery = useForumOptions(forum).layout === ForumLayout.GRID;
  const { columns, columnWidth } = getForumGridColumns(width);

  if (postIds.length === 0 || width === 0) {
    return null;
  }

  return (
    <ul
      className={styles.posts}
      style={isGallery ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
    >
      {postIds.map((id) => (
        <PostCard
          key={id}
          ref={postRef}
          forum={forum}
          postId={id}
          query={query}
          width={isGallery ? columnWidth : width}
        />
      ))}
    </ul>
  );
};
