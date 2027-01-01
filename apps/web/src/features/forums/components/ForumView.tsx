import { Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  AdvancedScrollerAuto,
  AdvancedScrollerThin,
  Clickable,
  ForumLayout,
  MessageMarkdownRendererContext,
  renderMessageMarkdown,
  Text,
} from 'discord-mana';
import { useState, type UIEvent } from 'react';
import { useFileDrop } from '@/features/composer';
import { useForumOptions } from '@/features/forums/hooks/useForumOptions';
import { useForumPosts } from '@/features/forums/hooks/useForumPosts';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { usePostSearch } from '@/features/forums/hooks/usePostSearch';
import { useVisiblePosts } from '@/features/forums/hooks/useVisiblePosts';
import { useWidth } from '@/features/forums/hooks/useWidth';
import { useReading } from '@/features/messages/hooks/useReading';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { EmptyForum } from './EmptyForum';
import { ForumHeader } from './ForumHeader';
import styles from './ForumView.module.css';
import { PostSection } from './PostSection';

const PAGE_SIZE = 50;
const LOAD_DISTANCE = 400;
const PLACEHOLDERS = [0, 1, 2, 3, 4];

/** A forum or media channel: its posts, and the form to make one. */
export const ForumView = ({ forum }: { forum: Channel }) => {
  const { id } = forum;
  const options = useForumOptions(forum);
  const form = usePostForm(id);
  const { ref: widthRef, width } = useWidth();
  const postRef = useVisiblePosts(id, options.sortOrder);
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  const canReadHistory = usePermissions(id).can(Permissions.ReadMessageHistory);

  // Before the posts, because opening it is what loads the first ones.
  useReading(id);

  const { activeIds, archivedIds, newCount, isLoading, loadMore } = useForumPosts(forum, options);

  const query = form.isOpen || form.isStarted ? '' : form.name.trim();
  const search = usePostSearch(forum, options, canReadHistory ? query : '');

  const isGallery = options.layout === ForumLayout.GRID;
  const foundIds = search?.postIds;
  const isEmpty = activeIds.length === 0 && !isLoading && !foundIds;
  const Scroller = isGallery ? AdvancedScrollerThin : AdvancedScrollerAuto;
  const shared = { forum, width, postRef };

  const onScroll = ({ currentTarget: { scrollHeight, scrollTop, clientHeight } }: UIEvent<HTMLElement>) => {
    if (scrollHeight - scrollTop - clientHeight > LOAD_DISTANCE || foundIds) {
      return;
    }

    if (shownCount < activeIds.length + archivedIds.length) {
      setShownCount(shownCount + PAGE_SIZE);
    } else if (canReadHistory) {
      loadMore();
    }
  };

  const renderPosts = () => {
    if (!canReadHistory && query !== '') {
      return (
        <Text className={styles.notice} variant="body-md/normal" color="text-muted">
          {intl.format(t.FORUM_CHANNEL_NO_SEARCH_POST_HISTORY, { channelName: forum.name ?? '' })}
        </Text>
      );
    }

    if (foundIds) {
      return <PostSection {...shared} postIds={foundIds} query={query} />;
    }

    return (
      <>
        <PostSection {...shared} postIds={activeIds.slice(0, shownCount)} />

        {canReadHistory && archivedIds.length > 0 && activeIds.length > 0 && (
          <Text className={styles.older} variant="body-sm/medium" color="text-muted">
            {intl.string(t.FORUM_SECTION_ARCHIVED)}
          </Text>
        )}

        {canReadHistory ? (
          <PostSection {...shared} postIds={archivedIds.slice(0, Math.max(shownCount - activeIds.length, 0))} />
        ) : (
          <Text className={styles.notice} variant="body-md/normal" color="text-muted">
            {intl.format(t.FORUM_CHANNEL_NO_POST_HISTORY, { channelName: forum.name ?? '' })}
          </Text>
        )}
      </>
    );
  };

  return (
    <div className={styles.forum} {...useFileDrop(forum)}>
      <Scroller className={clsx(styles.scroller, isGallery && styles.gallery)} onScroll={onScroll}>
        <div ref={widthRef}>
          <ForumHeader
            forum={forum}
            query={canReadHistory ? query : ''}
            isSearching={search?.isLoading ?? false}
            resultCount={foundIds?.length ?? null}
          />

          {isEmpty && <EmptyForum forum={forum} />}

          <MessageMarkdownRendererContext.Provider value={renderMessageMarkdown}>
            {renderPosts()}
          </MessageMarkdownRendererContext.Provider>

          {isLoading && !isGallery && PLACEHOLDERS.map((index) => <div key={index} className={styles.placeholder} />)}
        </div>
      </Scroller>

      {newCount > 0 && (
        <Clickable className={styles.newPosts} onClick={() => client.threads.refresh(id)}>
          <Text variant="body-md/medium" color="text-brand">
            {intl.formatToPlainString(t.NEW_FORUM_POST_COUNT, { count: newCount })}
          </Text>
        </Clickable>
      )}
    </div>
  );
};
