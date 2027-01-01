import { intl, t } from '@discord/i18n';
import { useRef, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import clsx from 'clsx';
import { Anchor, Avatar, FocusRing, ScrollerThin, XSmallIcon, useMergeRefs } from 'discord-mana';
import styles from './TagSearchField.module.css';

export interface SearchTag {
  id: string;
  label: string;

  /** Shown in place of the label. */
  content?: ReactNode;

  avatar?: string;

  /** A dot before the label, for roles. */
  color?: string;
}

export interface TagSearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  query: string;
  onQueryChange: (query: string) => void;

  /** What was picked already. */
  tags: SearchTag[];

  onRemoveTag: (id: string) => void;

  /** Shows the placeholder after the tags too. */
  keepsPlaceholder?: boolean;

  ref?: Ref<HTMLInputElement>;
}

/** A search field that holds what was picked. Clicking a tag takes it out. */
export const TagSearchField = ({
  query,
  onQueryChange,
  tags,
  onRemoveTag,
  placeholder,
  keepsPlaceholder,
  ref,
  ...props
}: TagSearchFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergeRefs(inputRef, ref);

  return (
    <FocusRing focusTarget={inputRef} ringTarget={fieldRef}>
      <div ref={fieldRef} className={styles.field}>
        <ScrollerThin className={styles.scroller}>
          {tags.map(({ id, label, content, avatar, color }) => (
            <Anchor key={id} className={styles.tag} onClick={() => onRemoveTag(id)}>
              {avatar && <Avatar src={avatar} size="SIZE_16" aria-hidden />}
              {color && <span className={styles.color} style={{ backgroundColor: color }} />}
              <span className={styles.label}>{content ?? label}</span>
              <XSmallIcon className={styles.remove} size="md" color="currentColor" aria-label={intl.string(t.REMOVE)} />
            </Anchor>
          ))}

          <input
            type="text"
            role="combobox"
            aria-haspopup="listbox"
            aria-autocomplete="list"
            aria-expanded
            spellCheck={false}
            {...props}
            ref={mergedRef}
            className={clsx(styles.input, { [styles.afterTags]: tags.length > 0 })}
            placeholder={tags.length === 0 || keepsPlaceholder ? placeholder : ''}
            value={query}
            onChange={(event) => onQueryChange(event.currentTarget.value)}
          />
        </ScrollerThin>
      </div>
    </FocusRing>
  );
};
