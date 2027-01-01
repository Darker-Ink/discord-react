import { intl, t } from '@discord-react/intl';
import type { ReactNode } from 'react';
import { TextInput, getDefaultAvatarURL } from 'discord-mana';
import type { RecipientPicker } from '@/features/dms/hooks/useRecipientPicker';
import { getDisplayName } from '@/shared/lib/names';
import styles from './RecipientSearch.module.css';

interface RecipientSearchProps {
  picker: RecipientPicker;

  /** Someone picked isn't a friend, so they'll get an invite. */
  hasInvited: boolean;

  /** The list under it. */
  listId: string;

  activeCellId?: string;

  /** Shown next to the field. */
  children?: ReactNode;
}

/** Who was picked, and a field to search for more. */
export const RecipientSearch = ({ picker, hasInvited, listId, activeCellId, children }: RecipientSearchProps) => (
  <div className={styles.search}>
    <TextInput
      inputRef={picker.inputRef}
      fullWidth
      autoFocus
      role="combobox"
      aria-label={intl.string(t.SEARCH)}
      aria-autocomplete="list"
      aria-haspopup="grid"
      aria-controls={listId}
      aria-expanded
      aria-activedescendant={activeCellId}
      placeholder={picker.selected.length === 0 ? intl.string(t.SEARCH) : ''}
      helperText={
        hasInvited ? intl.string(t.GROUP_DM_INVITE_SUBTITLE_NON_FRIENDS) : intl.string(t.GROUP_DM_INVITE_SUBTITLE)
      }
      leading={{
        type: 'tags',
        label: intl.string(t.GROUP_DM_INVITE_TO),

        items: picker.selected.map((person) => ({
          id: person.id,
          label: getDisplayName(person),
          icon: { type: 'avatar', src: getDefaultAvatarURL(person, 32) },
        })),

        onRemove: (ids) => {
          ids.forEach((id) => picker.remove(String(id)));
          picker.inputRef.current?.focus();
        },
      }}
      value={picker.query}
      onChange={picker.search}
      onKeyDown={picker.handleKeyDown}
    />

    {children}
  </div>
);
