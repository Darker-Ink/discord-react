import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button, ChevronSmallDownIcon, ForumTag, Popout, TagIcon } from 'discord-mana';
import { useRef } from 'react';
import { useFirstRow } from '@/features/forums/hooks/useFirstRow';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { useUsableTags } from '@/features/forums/hooks/useUsableTags';
import { changePostForm } from '@/features/forums/lib/postForm';
import { toggleItem } from '@/features/forums/lib/toggleItem';
import styles from './PostTags.module.css';
import { PostTagSearch } from './PostTagSearch';

const MAX_TAGS = 5;

/** The tags of the post that the user is writing. */
export const PostTags = ({ forum }: { forum: Channel }) => {
  const buttonRef = useRef<HTMLDivElement>(null);
  const { tagIds } = usePostForm(forum.id);
  const tags = useUsableTags(forum);
  const { ref, end, isOverflowing } = useFirstRow();
  const isFull = tagIds.length >= MAX_TAGS;

  if (tags.length === 0) {
    return null;
  }

  const toggle = (tagId: string) => {
    if (!isFull || tagIds.includes(tagId)) {
      changePostForm(forum.id, { tagIds: toggleItem(tagIds, tagId) });
    }
  };

  return (
    <div className={styles.tags}>
      <TagIcon className={styles.icon} size="xs" color="currentColor" />

      <div className={styles.row}>
        <div ref={ref} className={styles.list}>
          {tags.map((tag) => (
            <ForumTag
              key={tag.id}
              tag={tag}
              size={ForumTag.Sizes.SMALL}
              selected={tagIds.includes(tag.id)}
              disabled={isFull && !tagIds.includes(tag.id)}
              ariaLabel={intl.formatToPlainString(t.FORUM_TAG_A11Y_ADD_TAG, { tagName: tag.name })}
              onClick={() => toggle(tag.id)}
            />
          ))}
        </div>
      </div>

      {isOverflowing && (
        <Popout
          targetElementRef={buttonRef}
          position="bottom"
          align="center"
          renderPopout={({ closePopout }) => (
            <PostTagSearch tags={tags} tagIds={tagIds} onSelect={toggle} onClose={closePopout} />
          )}
        >
          {(props) => (
            <div ref={buttonRef} className={styles.more} style={{ insetInlineStart: end }}>
              <Button
                {...props}
                size="sm"
                variant="secondary"
                icon={ChevronSmallDownIcon}
                iconPosition="end"
                text={intl.string(t.FORUM_TAG_SEE_MORE_A11Y_LABEL_V2)}
              />
            </div>
          )}
        </Popout>
      )}
    </div>
  );
};
