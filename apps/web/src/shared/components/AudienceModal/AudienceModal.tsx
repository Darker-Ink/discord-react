import { intl, t } from '@discord-react/intl';
import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { OverwriteType } from 'discord-api-types/v10';
import {
  DEFAULT_ROLE_COLOR_STRING,
  Heading,
  ListNavigatorProvider,
  Modal,
  getDefaultAvatarURL,
  getListContainerProps,
  getRoleColorString,
  type ModalProps,
} from 'discord-mana';
import { TagSearchField, type SearchTag } from '@/shared/components/TagSearchField';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';
import { getDisplayName } from '@/shared/lib/names';
import { AudienceRow } from './AudienceRow';
import styles from './AudienceRow.module.css';
import { searchAudience, type Audience, type MemberOrRole } from './audience';

const SECTIONS = [
  { title: t.ROLES, key: 'roles' },
  { title: t.MEMBERS, key: 'members' },
] as const;

export interface AudienceModalProps extends Omit<ModalProps, 'input' | 'listProps' | 'children' | 'size'> {
  /** From `createAudience`. */
  audience: Audience;

  selected: MemberOrRole[];
  onChange: (selected: MemberOrRole[]) => void;

  /** How many can be selected. No limit when it's left out. */
  limit?: number;

  /** Looks up members that aren't loaded yet. */
  onSearchMembers?: (query: string) => void;

  placeholder: string;

  /** Above the search field. */
  description?: ReactNode;

  /** Under the search field. It's also what screen readers call the field. */
  hint?: ReactNode;
}

const toTag = (item: MemberOrRole): SearchTag =>
  item.type === OverwriteType.Role
    ? { id: item.id, label: item.role.name, color: getRoleColorString(item.role) ?? DEFAULT_ROLE_COLOR_STRING }
    : { id: item.id, label: getDisplayName(item.user), avatar: getDefaultAvatarURL(item.user, 16) };

/** Picks roles and members in one list, like for who can see a channel. */
export const AudienceModal = ({
  audience,
  selected,
  onChange,
  limit = Infinity,
  onSearchMembers,
  placeholder,
  description,
  hint,
  ...props
}: AudienceModalProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { navigator, listRef, setList } = useScrollerListNavigator(id);

  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>();

  const matches = useMemo(() => searchAudience(audience, query), [audience, query]);
  const rows: MemberOrRole[] = [...matches.roles, ...matches.members];
  const activeRow = rows.findIndex((item) => item.id === activeId);
  const selectedIds = new Set(selected.map((item) => item.id));

  const isPicked = (item: MemberOrRole) => item.isLocked || selectedIds.has(item.id);
  const isDisabled = (item: MemberOrRole) => item.isLocked || (!isPicked(item) && selected.length >= limit);
  const getRowId = (item: MemberOrRole) => `${id}-${item.id}`;

  const search = (next: string) => {
    setQuery(next);
    onSearchMembers?.(next.trim().replace(/^@/, ''));
  };

  const remove = (itemId: string) => onChange(selected.filter((item) => item.id !== itemId));

  const toggle = (item: MemberOrRole) => {
    if (isDisabled(item)) {
      return;
    }

    if (selectedIds.has(item.id)) {
      remove(item.id);
    } else {
      onChange([...selected, item]);
    }

    search('');
    inputRef.current?.focus();
  };

  const moveTo = (row: number) => {
    const item = rows.at(row % rows.length);

    if (!item) {
      return;
    }

    const isRole = item.type === OverwriteType.Role;

    setActiveId(item.id);

    listRef.current?.scrollToIndex({
      section: isRole ? 0 : 1,
      row: isRole ? rows.indexOf(item) : rows.indexOf(item) - matches.roles.length,
      padding: 8,
    });
  };

  const handleKeys: Record<string, () => void> = {
    ArrowDown: () => moveTo(activeRow + 1),
    ArrowUp: () => moveTo(Math.max(activeRow, 0) - 1),

    Enter: () => {
      const item = rows[activeRow] ?? (query ? rows[0] : undefined);

      if (item) {
        toggle(item);
      }
    },

    // The first press clears the search, the second leaves it and the third closes the modal.
    Escape: () => (query ? search('') : inputRef.current?.blur()),
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Backspace' && !query && selected.length > 0) {
      event.preventDefault();
      remove(selected[selected.length - 1].id);
    } else if (event.key in handleKeys) {
      event.preventDefault();
      event.stopPropagation();
      handleKeys[event.key]();
    }
  };

  return (
    <ListNavigatorProvider navigator={navigator}>
      <Modal
        {...props}
        input={
          <>
            {description}

            <TagSearchField
              ref={inputRef}
              autoFocus
              query={query}
              onQueryChange={search}
              tags={selected.map(toTag)}
              onRemoveTag={remove}
              placeholder={placeholder}
              onKeyDown={handleKeyDown}
              aria-labelledby={`${id}-hint`}
              aria-controls={id}
              aria-activedescendant={activeRow >= 0 ? getRowId(rows[activeRow]) : undefined}
            />

            <div id={`${id}-hint`}>{hint}</div>
          </>
        }
        listProps={{
          ...getListContainerProps(navigator),
          role: undefined,

          ref: setList,

          innerId: id,
          innerAriaMultiselectable: true,
          sections: SECTIONS.map(({ key }) => matches[key].length),
          sectionHeight: 32,
          rowHeight: 40,

          renderSection: ({ section }) => (
            <Heading key={SECTIONS[section].key} className={styles.heading} variant="heading-xs/semibold">
              {intl.string(SECTIONS[section].title)}
            </Heading>
          ),

          renderRow: ({ section, row }) => {
            const item = matches[SECTIONS[section].key][row];

            return (
              item && (
                <AudienceRow
                  key={item.id}
                  id={getRowId(item)}
                  item={item}
                  isActive={item.id === activeId}
                  isSelected={isPicked(item)}
                  isDisabled={isDisabled(item)}
                  onHover={() => setActiveId(item.id)}
                  onClick={() => toggle(item)}
                />
              )
            );
          },
        }}
      />
    </ListNavigatorProvider>
  );
};
