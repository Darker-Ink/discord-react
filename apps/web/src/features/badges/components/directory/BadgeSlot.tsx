import type { Badge } from '@discord/core';
import clsx from 'clsx';
import { Clickable, useListItem } from 'discord-mana';
import { getBadgeLabel } from '@/features/badges/lib/badgeText';
import { BADGE_PANEL_ID, getBadgeTabId } from '@/features/badges/lib/tabIds';
import styles from './BadgeSlot.module.css';

interface BadgeSlotProps {
  itemId: string;
  badge: Badge;
  isSelected: boolean;
  onSelect: () => void;
}

export const BadgeSlot = ({ itemId, badge, isSelected, onSelect }: BadgeSlotProps) => (
  <Clickable
    {...useListItem(itemId)}
    role="tab"
    id={getBadgeTabId(badge)}
    aria-label={getBadgeLabel(badge)}
    aria-selected={isSelected}
    aria-controls={isSelected ? BADGE_PANEL_ID : undefined}
    className={clsx(styles.slot, isSelected && styles.selected)}
    onClick={onSelect}
  >
    {badge.simple_icon_url && (
      <img src={badge.simple_icon_url} alt="" aria-hidden draggable={false} className={styles.icon} />
    )}
  </Clickable>
);
