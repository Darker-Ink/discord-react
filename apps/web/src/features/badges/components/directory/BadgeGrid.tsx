import type { Badge, BadgeId } from '@discord/core';
import {
  Heading,
  ListNavigatorContainer,
  ListNavigatorProvider,
  ListOrientation,
  useListNavigator,
} from 'discord-mana';
import type { Ref } from 'react';
import { BadgeSlot } from './BadgeSlot';
import styles from './BadgeGrid.module.css';

interface BadgeGridProps {
  id: string;
  badges: Badge[];
  selectedId: BadgeId | undefined;
  onSelect: (badgeId: BadgeId) => void;
  heading?: string;

  /** For screen readers, when there's no heading. */
  label?: string;
}

const stay = () => Promise.resolve();

/** Badges as tabs. The arrow keys move through them. */
export const BadgeGrid = ({ id, badges, selectedId, onSelect, heading, label }: BadgeGridProps) => {
  const headingId = `${id}-heading`;

  const navigator = useListNavigator({
    id,
    isEnabled: true,
    orientation: ListOrientation.HORIZONTAL,
    scrollToStart: stay,
    scrollToEnd: stay,
  });

  return (
    <div className={styles.section}>
      {heading && (
        <Heading id={headingId} variant="heading-xs/medium" color="text-default">
          {heading}
        </Heading>
      )}

      <ListNavigatorProvider navigator={navigator}>
        <ListNavigatorContainer>
          {(props) => (
            <div
              {...props}
              ref={props.ref as Ref<HTMLDivElement>}
              role="tablist"
              aria-labelledby={heading && headingId}
              aria-label={label}
              className={styles.grid}
            >
              {badges.map((badge, index) => (
                <BadgeSlot
                  key={badge.badge_id}
                  itemId={`item-${index}`}
                  badge={badge}
                  isSelected={badge.badge_id === selectedId}
                  onSelect={() => onSelect(badge.badge_id)}
                />
              ))}
            </div>
          )}
        </ListNavigatorContainer>
      </ListNavigatorProvider>
    </div>
  );
};
