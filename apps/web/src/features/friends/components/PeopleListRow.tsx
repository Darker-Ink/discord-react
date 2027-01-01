import clsx from 'clsx';
import { Clickable, useListItem } from 'discord-mana';
import { useState, type ReactNode } from 'react';
import type { Person } from '@/features/friends/lib/people';
import { UserMenu } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './PeopleListRow.module.css';

export interface PeopleListRowProps {
  person: Pick<Person, 'id' | 'user'>;

  /** What screen readers say a click does. */
  label: string;

  onClick: () => void;

  /** Something in the row has a menu open. */
  isActive?: boolean;

  /** Without the space around it, and with a line below each instead of between them. */
  isInModal?: boolean;

  children: (isHighlighted: boolean) => ReactNode;
}

const FOCUS_OFFSET = { left: -8, right: -8 };

/** What all the rows of the friends page have in common. */
export const PeopleListRow = ({
  person,
  label,
  onClick,
  isActive = false,
  isInModal = false,
  children,
}: PeopleListRowProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const { id, user } = person;
  const itemProps = useListItem(id);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={null} />
  ));

  const isOpen = isActive || contextMenu !== null;

  return (
    <>
      {!isInModal && <div className={clsx(styles.divider, (isOpen || isHovered) && styles.hiddenDivider)} />}

      <div
        className={clsx(styles.row, isInModal && styles.inModal, isOpen && styles.active)}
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
