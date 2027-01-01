import type { User } from '@discord-react/core';
import clsx from 'clsx';
import { Clickable, useListItem } from 'discord-mana';
import { useState, type ReactNode } from 'react';
import { UserMenu } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './PeopleListRow.module.css';

interface PeopleListRowProps {
  user: User;

  /** What screen readers say a click does. */
  label: string;

  onClick: () => void;

  /** Something in the row has a menu open. */
  isActive?: boolean;

  children: (isHighlighted: boolean) => ReactNode;
}

const FOCUS_OFFSET = { left: -8, right: -8 };

/** What all the rows of the friends page have in common. */
export const PeopleListRow = ({ user, label, onClick, isActive = false, children }: PeopleListRowProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const itemProps = useListItem(user.id);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={null} />
  ));

  const isOpen = isActive || contextMenu !== null;

  return (
    <>
      <div className={clsx(styles.divider, (isOpen || isHovered) && styles.hiddenDivider)} />

      <div
        className={clsx(styles.row, isOpen && styles.active)}
        role={itemProps.role}
        onContextMenu={openContextMenu}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Clickable
          {...itemProps}
          role="button"
          className={styles.button}
          aria-label={label}
          focusProps={{ offset: FOCUS_OFFSET }}
          onClick={onClick}
        />

        <div className={styles.content}>{children(isHovered || isOpen)}</div>
      </div>

      {contextMenu}
    </>
  );
};
