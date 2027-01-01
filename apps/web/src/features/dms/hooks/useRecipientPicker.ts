import { intl, t } from '@discord/i18n';
import { useRef, useState, type KeyboardEvent } from 'react';
import { AccessibilityAnnouncer, type ListScrollerHandle } from 'discord-mana';
import { getRecipientSections, type Recipient } from '@/features/dms/lib/recipients';
import { getDisplayName } from '@/shared/lib/names';

const SCROLL_PADDING = 8;

interface RecipientPickerOptions {
  friends: Recipient[];
  serverMembers?: Recipient[];

  /** More members are being looked for. */
  isSearching: boolean;

  onSearch?: (query: string) => void;

  /** In the conversation already. */
  isIncluded: (userId: string) => boolean;

  /** How many people can be picked. */
  limit: number;
}

/** What's searched for, who's picked, and the row the arrow keys are on. */
export const useRecipientPicker = ({
  friends,
  serverMembers,
  isSearching,
  onSearch,
  isIncluded,
  limit,
}: RecipientPickerOptions) => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Recipient[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [closedTitles, setClosedTitles] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<ListScrollerHandle>(null);

  const sections = getRecipientSections({ friends, serverMembers, query, isSearching }).map((section) => ({
    ...section,
    isOpen: section.title === null || !closedTitles.includes(section.title),
  }));

  const visible = sections.flatMap(({ isOpen, people }) => (isOpen ? people : []));

  // Closing a section can leave fewer rows.
  const activeRow = Math.min(activeIndex, Math.max(0, visible.length - 1));

  const isFull = selected.length >= limit;
  const isSelected = (userId: string) => selected.some(({ id }) => id === userId);

  const search = (nextQuery: string) => {
    setQuery(nextQuery);
    setActiveIndex(0);

    if (nextQuery.trim()) {
      onSearch?.(nextQuery);
    }
  };

  const remove = (userId: string) => {
    const person = selected.find(({ id }) => id === userId);

    if (person) {
      setSelected((current) => current.filter(({ id }) => id !== userId));

      AccessibilityAnnouncer.announce(
        intl.formatToPlainString(t.GROUP_DM_INVITE_FRIEND_REMOVED_ANNOUNCEMENT, { username: getDisplayName(person) }),
        'polite',
      );
    }
  };

  const toggle = (person: Recipient) => {
    if (isIncluded(person.id)) {
      return;
    }

    if (isSelected(person.id)) {
      remove(person.id);

      return;
    }

    if (isFull) {
      return;
    }

    setSelected((current) => [...current, person]);

    AccessibilityAnnouncer.announce(
      intl.formatToPlainString(t.GROUP_DM_INVITE_FRIEND_ADDED_ANNOUNCEMENT, { username: getDisplayName(person) }),
      'polite',
    );

    if (query) {
      search('');
      inputRef.current?.focus();
    }
  };

  const toggleSection = (title: string) => {
    setClosedTitles((current) =>
      current.includes(title) ? current.filter((closed) => closed !== title) : [...current, title],
    );
  };

  const moveTo = (index: number) => {
    const next = (index + visible.length) % visible.length;
    let row = next;

    setActiveIndex(next);

    for (const [section, { isOpen, people }] of sections.entries()) {
      if (isOpen && row < people.length) {
        listRef.current?.scrollToIndex({ section, row, padding: SCROLL_PADDING });

        return;
      }

      row -= isOpen ? people.length : 0;
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowDown: () => visible.length > 0 && moveTo(activeRow + 1),
      ArrowUp: () => visible.length > 0 && moveTo(activeRow - 1),
      Enter: () => visible[activeRow] && toggle(visible[activeRow]),
    };

    if (!query && selected.length > 0) {
      actions.Backspace = () => remove(selected[selected.length - 1].id);
    }

    if (actions[event.key]) {
      event.preventDefault();
      event.stopPropagation();
      actions[event.key]();
    }
  };

  return {
    query,
    search,
    sections,
    selected,
    isSelected,
    isFull,
    toggle,
    remove,
    toggleSection,
    activeId: visible[activeRow]?.id,
    setActive: (person: Recipient) => setActiveIndex(visible.indexOf(person)),
    handleKeyDown,
    inputRef,
    listRef,
  };
};

export type RecipientPicker = ReturnType<typeof useRecipientPicker>;
