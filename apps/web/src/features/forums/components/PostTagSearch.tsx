import type { ForumTag } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Combobox, ComboboxInput, ComboboxListbox, Emoji, TagIcon } from 'discord-mana';
import { useMemo } from 'react';
import styles from './PostTagSearch.module.css';

interface PostTagSearchProps {
  tags: ForumTag[];
  tagIds: string[];
  onSelect: (tagId: string) => void;
  onClose: () => void;
}

const renderIcon = ({ emoji_id: id, emoji_name: name }: ForumTag) => {
  return id || name ? <Emoji emojiId={id} emojiName={name} alt="" /> : <TagIcon size="md" color="currentColor" />;
};

/** For forums with more tags than fit in the form. */
export const PostTagSearch = ({ tags, tagIds, onSelect, onClose }: PostTagSearchProps) => {
  const label = intl.string(t.FORUM_TAG_POST_SEARCH_PLACEHOLDER);

  const options = useMemo(() => {
    return tags.map((tag) => ({ id: tag.id, value: tag.id, label: tag.name, leading: renderIcon(tag) }));
  }, [tags]);

  const onChange = (values: string[]) => {
    const changed = tags.find(({ id }) => values.includes(id) !== tagIds.includes(id));

    if (changed) {
      onSelect(changed.id);
      onClose();
    }
  };

  return (
    <div className={styles.search}>
      <Combobox selectionMode="multiple" options={options} value={tagIds} onSelectionChange={onChange}>
        <ComboboxInput placeholder={label} aria-label={label} />
        <ComboboxListbox />
      </Combobox>
    </div>
  );
};
