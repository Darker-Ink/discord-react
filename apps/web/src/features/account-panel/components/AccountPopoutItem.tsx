import { intl, t } from '@discord/i18n';
import { ChevronSmallRightIcon, Clickable, Popout, Text, type PopoutTriggerProps } from 'discord-mana';
import { useRef, useState, type ReactNode } from 'react';
import styles from './AccountPopoutItem.module.css';

const ARROW = <ChevronSmallRightIcon size="xs" color="currentColor" />;

interface AccountPopoutItemProps {
  icon: ReactNode;
  label: ReactNode;
  subtext?: string | null;

  /** After the text. */
  trailing?: ReactNode;

  /** With a menu too, only the arrow opens that with a click. */
  onClick?: () => void;

  /** Opens next to it, with the mouse over it or a click. */
  renderMenu?: (props: { onClose: () => void }) => ReactNode;
}

export const AccountPopoutItem = ({ icon, label, subtext, trailing, onClick, renderMenu }: AccountPopoutItemProps) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const openMenu = () => setMenuOpen(true);
  const closeMenu = () => setMenuOpen(false);

  const content = (
    <>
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

      {trailing}
    </>
  );

  if (!renderMenu) {
    return (
      <li className={styles.item}>
        <div className={styles.row}>
          <Clickable className={styles.button} onClick={onClick}>
            {content}
          </Clickable>
        </div>
      </li>
    );
  }

  const renderRow = (popoutProps: PopoutTriggerProps) => (
    <div ref={rowRef} className={styles.row}>
      {onClick ? (
        <>
          <Clickable className={styles.button} onClick={onClick}>
            {content}
          </Clickable>

          <Clickable
            {...popoutProps}
            className={styles.arrow}
            aria-label={intl.string(t.MORE_OPTIONS)}
            onClick={openMenu}
          >
            {ARROW}
          </Clickable>
        </>
      ) : (
        <Clickable {...popoutProps} className={styles.button} onClick={openMenu}>
          {content}
          {ARROW}
        </Clickable>
      )}
    </div>
  );

  return (
    <li className={styles.item} onMouseEnter={openMenu} onMouseLeave={closeMenu}>
      <Popout
        targetElementRef={rowRef}
        position="right"
        align="top"
        spacing={0}
        shouldShow={isMenuOpen}
        onRequestClose={closeMenu}
        renderPopout={() => <div className={styles.menu}>{renderMenu({ onClose: closeMenu })}</div>}
      >
        {renderRow}
      </Popout>
    </li>
  );
};
