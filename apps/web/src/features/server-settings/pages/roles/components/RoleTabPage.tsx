import { clsx } from 'clsx';
import { AdvancedScrollerAuto } from 'discord-mana';
import { useState, type ReactNode } from 'react';
import { RoleHeader, type RoleHeaderProps } from './RoleHeader';
import styles from './RoleTabPage.module.css';

interface RoleTabPageProps {
  header: RoleHeaderProps;

  /** Stays at the top too. */
  toolbar?: ReactNode;

  children: ReactNode;
}

/** A tab of the role editor. What's in it scrolls under the header. */
export const RoleTabPage = ({ header, toolbar, children }: RoleTabPageProps) => {
  const [isScrolled, setIsScrolled] = useState(false);

  return (
    <AdvancedScrollerAuto
      className={styles.scroller}
      onScroll={(event) => setIsScrolled(event.currentTarget.scrollTop > 0)}
    >
      <div className={styles.page}>
        <div className={clsx(styles.header, isScrolled && styles.raised)}>
          <RoleHeader {...header} />
          {toolbar}
        </div>

        {children}
      </div>
    </AdvancedScrollerAuto>
  );
};
