import type { Channel } from '@discord/core';
import clsx from 'clsx';
import { ForumLayout } from 'discord-mana';
import { useState } from 'react';
import { useHasUploads } from '@/features/composer/hooks/useUploads';
import { useForumOptions } from '@/features/forums/hooks/useForumOptions';
import { usePostDraft } from '@/features/forums/hooks/usePostDraft';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { changePostForm } from '@/features/forums/lib/postForm';
import { TaskBar } from '@/features/server-guide/components/tasks/TaskBar';
import styles from './ForumHeader.module.css';
import { PostForm } from './PostForm';
import { PostGuidelines } from './PostGuidelines';
import { SearchStatus, StartHelp } from './SearchStatus';
import { SortButton } from './SortButton';
import { TagFilter } from './TagFilter';

interface ForumHeaderProps {
  forum: Channel;

  /** What the user searches for. Empty while they write a post. */
  query: string;

  isSearching: boolean;

  /** Null while nothing was searched. */
  resultCount: number | null;
}

/** The bar to search and write posts, and below it what's shown of them. */
export const ForumHeader = ({ forum, query, isSearching, resultCount }: ForumHeaderProps) => {
  const { id } = forum;
  const isGallery = useForumOptions(forum).layout === ForumLayout.GRID;
  const [hasFocus, setHasFocus] = useState(false);
  const { isOpen, areGuidelinesOpen } = usePostForm(id);
  const [draft] = usePostDraft(id);
  const hasFiles = useHasUploads(id);

  const hasStatus = query !== '' && (isSearching || resultCount !== null);
  const hasHelp = !isOpen && hasFocus && draft.trim() === '' && !hasFiles;

  return (
    <header className={styles.header}>
      <TaskBar className={clsx(styles.task, isGallery && styles.inGallery)} channel={forum} />

      <div
        className={clsx(styles.bar, (hasStatus || hasHelp) && styles.withStatus)}
        onFocus={({ target }) => setHasFocus(target instanceof HTMLTextAreaElement)}
        onBlur={() => setHasFocus(false)}
      >
        <PostForm forum={forum} isSearching={hasStatus && isSearching} />
      </div>

      {(hasStatus || hasHelp) && (
        <div className={styles.status}>
          {hasStatus && (
            <SearchStatus
              query={query}
              isLoading={isSearching}
              resultCount={resultCount ?? 0}
              onClear={() => changePostForm(id, { name: '' })}
            />
          )}

          <div className={styles.space} />
          {hasHelp && <StartHelp forum={forum} />}
        </div>
      )}

      {areGuidelinesOpen && <PostGuidelines forum={forum} />}

      <div className={styles.filters}>
        <SortButton forum={forum} />
        <TagFilter forum={forum} />
      </div>
    </header>
  );
};
