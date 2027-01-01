import { intl, t } from '@discord/i18n';
import { Clickable } from 'discord-mana';
import type { MouseEventHandler, ReactNode } from 'react';
import { Collapse } from './Collapse';
import styles from './ExpandableCard.module.css';

interface ExpandableCardProps {
  header: ReactNode;
  isExpanded: boolean;
  onExpand: () => void;
  onContextMenu?: MouseEventHandler<HTMLElement>;
  children: ReactNode;
}

/** A card that opens when its header is clicked. */
export const ExpandableCard = ({ header, isExpanded, onExpand, onContextMenu, children }: ExpandableCardProps) => (
  <div className={styles.card}>
    <Clickable
      className={styles.header}
      aria-label={intl.string(t.EXPAND)}
      onClick={onExpand}
      onContextMenu={onContextMenu}
    >
      {header}
    </Clickable>

    <Collapse isExpanded={isExpanded}>{children}</Collapse>
  </div>
);
