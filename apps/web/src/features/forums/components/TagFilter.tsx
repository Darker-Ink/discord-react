import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, ForumTag, Popout, Text } from 'discord-mana';
import { useRef } from 'react';
import { useFirstRow } from '@/features/forums/hooks/useFirstRow';
import { useForumOptions } from '@/features/forums/hooks/useForumOptions';
import { changeForumOptions } from '@/features/forums/lib/forumFilters';
import { toggleItem } from '@/features/forums/lib/toggleItem';
import { TagCount } from './TagCount';
import styles from './TagFilter.module.css';
import { TagPicker } from './TagPicker';

/** The tags next to the sort button. Only posts with the picked ones are shown. */
export const TagFilter = ({ forum }: { forum: Channel }) => {
  const buttonRef = useRef<HTMLDivElement>(null);
  const { tagIds } = useForumOptions(forum);
  const { ref, end } = useFirstRow();
  const { available_tags: tags = [] } = forum;

  if (tags.length === 0) {
    return null;
  }

  return (
    <>
      <div className={styles.divider} />

      <div className={styles.filter}>
        <div className={styles.row}>
          <div ref={ref} className={styles.tags}>
            {tags.map((tag) => (
              <ForumTag
                key={tag.id}
                tag={tag}
                selected={tagIds.includes(tag.id)}
                onClick={() => changeForumOptions(forum.id, { tagIds: toggleItem(tagIds, tag.id) })}
              />
            ))}
          </div>
        </div>

        <Popout
          targetElementRef={buttonRef}
          position="bottom"
          align="right"
          renderPopout={({ closePopout }) => <TagPicker forum={forum} onClose={closePopout} />}
        >
          {(props, { isShown }) => {
            const Chevron = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

            return (
              <Clickable
                {...props}
                innerRef={buttonRef}
                className={styles.button}
                style={{ insetInlineStart: end }}
                aria-label={intl.string(
                  tagIds.length > 0 ? t.FORUM_TAG_SEE_MORE_A11Y_LABEL : t.FORUM_TAG_ALL_A11Y_LABEL,
                )}
              >
                {tagIds.length > 0 ? (
                  <TagCount count={tagIds.length} />
                ) : (
                  <Text variant="body-sm/medium" color="currentColor">
                    {intl.string(t.FORUM_TAG_ALL)}
                  </Text>
                )}

                <Chevron size="custom" color="currentColor" width={20} height={20} />
              </Clickable>
            );
          }}
        </Popout>
      </div>
    </>
  );
};
