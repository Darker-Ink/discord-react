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

const NO_POSITION = { section: 0, row: -1 };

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

  // A place in the list and not an item, so it stays where it is when a search changes what's there.
  const [active, setActive] = useState(NO_POSITION);

  const matches = useMemo(() => searchAudience(audience, query), [audience, query]);
  const sections: MemberOrRole[][] = [matches.roles, matches.members];
  const activeItem: MemberOrRole | undefined = sections[active.section][active.row];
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

  const moveTo = (section: number, row: number) => {
    setActive({ section, row });
    listRef.current?.scrollToIndex({ section, row, padding: 8 });
  };

  /** Goes on in the other section at the end of one, unless nothing was found there. */
  const moveToOtherSection = (edge: 'first' | 'last') => {
    const other = 1 - active.section;
    const section = sections[other].length > 0 ? other : active.section;

    if (sections[section].length > 0) {
      moveTo(section, edge === 'first' ? 0 : sections[section].length - 1);
    }
  };

  const handleKeys: Record<string, () => void> = {
    ArrowDown: () => {
      if (active.row + 1 < sections[active.section].length) {
        moveTo(active.section, active.row + 1);
      } else {
        moveToOtherSection('first');
      }
    },

    ArrowUp: () => {
      if (active.row > 0) {
        moveTo(active.section, active.row - 1);
      } else {
        moveToOtherSection('last');
      }
    },

    Enter: () => {
      if (activeItem) {
        toggle(activeItem);
      } else if (active.row === -1) {
        search('');
      }
    },

    Escape: () => inputRef.current?.blur(),
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Backspace' && !query && selected.length > 0) {
      event.preventDefault();
      remove(selected[selected.length - 1].id);
    } else if (event.key === 'Escape' && query) {
      // It closes the modal too. Without a search it only leaves the field.
      search('');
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
              aria-activedescendant={activeItem && getRowId(activeItem)}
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
                  index={row}
                  count={matches[SECTIONS[section].key].length}
                  isActive={section === active.section && row === active.row}
                  isSelected={isPicked(item)}
                  isDisabled={isDisabled(item)}
                  onHover={() => setActive({ section, row })}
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
