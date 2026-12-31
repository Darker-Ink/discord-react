import { ChevronSmallRightIcon, Clickable, Popout, Text } from 'discord-mana';
import { useRef, useState, type ReactNode } from 'react';
import styles from './AccountPopoutItem.module.css';

interface AccountPopoutItemProps {
  icon: ReactNode;
  label: string;
  subtext?: string | null;
  onClick?: () => void;

  /** Opens next to it, with the mouse over it or a click. */
  renderMenu?: (props: { onClose: () => void }) => ReactNode;
}

export const AccountPopoutItem = ({ icon, label, subtext, onClick, renderMenu }: AccountPopoutItemProps) => {
  const rowRef = useRef<HTMLElement>(null);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const row = (
    <Clickable
      innerRef={rowRef}
      className={styles.row}
      aria-haspopup={renderMenu ? 'menu' : undefined}
      aria-expanded={renderMenu ? isMenuOpen : undefined}
      onClick={renderMenu ? () => setMenuOpen(true) : onClick}
    >
      <span className={styles.icon}>{icon}</span>

      <span className={styles.label}>
        <Text variant="body-sm/medium" color="currentColor" className={styles.title}>
          {label}
        </Text>

        {subtext && (
          <Text variant="body-xs/medium" color="currentColor">
            {subtext}
          </Text>
        )}
      </span>

      {renderMenu && <ChevronSmallRightIcon size="xs" color="currentColor" />}
    </Clickable>
  );

  if (!renderMenu) {
    return <li className={styles.item}>{row}</li>;
  }

  return (
    <li className={styles.item} onMouseEnter={() => setMenuOpen(true)} onMouseLeave={closeMenu}>
      <Popout
        targetElementRef={rowRef}
        position="right"
        align="top"
        spacing={0}
        shouldShow={isMenuOpen}
        onRequestClose={closeMenu}
        renderPopout={() => <div className={styles.menu}>{renderMenu({ onClose: closeMenu })}</div>}
      >
        {() => row}
      </Popout>
    </li>
  );
};
