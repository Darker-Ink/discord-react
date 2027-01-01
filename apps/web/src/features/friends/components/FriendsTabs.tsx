import clsx from 'clsx';
import { Clickable, NumberBadge, Text } from 'discord-mana';
import { useRef, type KeyboardEvent } from 'react';
import { intl, t } from '@discord-react/intl';
import { useFriendsTabs } from '@/features/friends/hooks/useFriendsTabs';
import { setFriendsTab, useFriendsTab } from '@/features/friends/lib/friendsTab';
import styles from './FriendsTabs.module.css';

export const FRIENDS_PANEL_ID = 'friends-panel';

/** Where a key moves the focus to, from the tab at `index`. */
const getNextIndex = (key: string, index: number, count: number) => {
  switch (key) {
    case 'ArrowLeft':
      return (index - 1 + count) % count;

    case 'ArrowRight':
      return (index + 1) % count;

    case 'Home':
      return 0;

    case 'End':
      return count - 1;

    default:
      return null;
  }
};

export const FriendsTabs = () => {
  const listRef = useRef<HTMLDivElement>(null);
  const tabs = useFriendsTabs();
  const selected = useFriendsTab();

  const moveFocus = (event: KeyboardEvent) => {
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])];
    const index = items.findIndex((item) => item === document.activeElement);
    const next = getNextIndex(event.key, index, items.length);

    if (next !== null) {
      event.preventDefault();
      items[next]?.focus();
    }
  };

  return (
    <div
      ref={listRef}
      className={styles.tabs}
      role="tablist"
      aria-orientation="horizontal"
      aria-label={intl.string(t.FRIENDS)}
      onKeyDown={moveFocus}
    >
      {tabs.map(({ id, label, description, count = 0 }) => {
        const isSelected = id === selected;

        return (
          <Clickable
            key={id}
            className={clsx(styles.tab, isSelected && styles.selected, id === 'add' && styles.add)}
            role="tab"
            tabIndex={isSelected ? 0 : -1}
            aria-label={description ?? (id === 'add' ? label : undefined)}
            aria-selected={isSelected}
            aria-controls={isSelected ? FRIENDS_PANEL_ID : undefined}
            onClick={() => setFriendsTab(id)}
          >
            <Text className={styles.label} variant="body-md/medium" color="none">
              {label}
              {count > 0 && <NumberBadge className={styles.badge} count={count} />}
            </Text>
          </Clickable>
        );
      })}
    </div>
  );
};
