import { intl, t } from '@discord-react/intl';
import type { Channel } from '@discord-react/core';
import { Dialog, ForumTag, Heading, TextButton } from 'discord-mana';
import { useForumOptions } from '@/features/forums/hooks/useForumOptions';
import { useUsableTags } from '@/features/forums/hooks/useUsableTags';
import { changeForumOptions } from '@/features/forums/lib/forumFilters';
import { toggleItem } from '@/features/forums/lib/toggleItem';
import { TagCount } from './TagCount';
import styles from './TagPicker.module.css';

interface TagPickerProps {
  forum: Channel;
  onClose: () => void;
}

/** All tags of a forum, to filter its posts. */
export const TagPicker = ({ forum, onClose }: TagPickerProps) => {
  const { tagIds } = useForumOptions(forum);
  const tags = useUsableTags(forum);

  const clear = () => {
    changeForumOptions(forum.id, { tagIds: [] });
    onClose();
  };

  return (
    <Dialog className={styles.picker} aria-label={intl.string(t.FORUM_TAG_FILTER_HEADER)}>
      <div className={styles.header}>
        <Heading variant="heading-sm/semibold" color="interactive-text-default">
          {intl.string(t.FORUM_TAG_POST_SELECT)}
        </Heading>

        <TagCount count={tagIds.length} />
      </div>

      <div className={styles.tags}>
        {tags.map((tag) => (
          <ForumTag
            key={tag.id}
            className={styles.tag}
            tag={tag}
            selected={tagIds.includes(tag.id)}
            onClick={() => changeForumOptions(forum.id, { tagIds: toggleItem(tagIds, tag.id) })}
          />
        ))}
      </div>

      <div className={styles.separator} />
      <TextButton text={intl.string(t.FORUM_CLEAR_ALL)} onClick={clear} />
    </Dialog>
  );
};
