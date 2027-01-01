import type { Channel } from '@discord-react/core';
import clsx from 'clsx';
import { useState } from 'react';
import { useStore } from 'zustand';
import { uploadStore } from '@/features/composer/lib/uploads';
import { usePostDraft } from '@/features/forums/hooks/usePostDraft';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { changePostForm } from '@/features/forums/lib/postForm';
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
  const [hasFocus, setHasFocus] = useState(false);
  const { isOpen, areGuidelinesOpen } = usePostForm(id);
  const [draft] = usePostDraft(id);
  const hasFiles = useStore(uploadStore, (uploads) => id in uploads);

  const hasStatus = query !== '' && (isSearching || resultCount !== null);
  const hasHelp = !isOpen && hasFocus && draft.trim() === '' && !hasFiles;

  return (
    <header className={styles.header}>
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
