import type { Badge, BadgeId, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, HeadingLevel, ScrollerThin, Text } from 'discord-mana';
import { getDisplayName } from '@/shared/lib/names';
import { BadgeGrid } from './BadgeGrid';
import { BadgeListTitle } from './BadgeListTitle';
import styles from './BadgeList.module.css';

interface BadgeListProps {
  /** Whose badges they are. The user's own without it. */
  user?: User;

  owned: Badge[];

  /** The ones they can still get. */
  earnable: Badge[];

  selectedId: BadgeId | undefined;
  onSelect: (badgeId: BadgeId) => void;
  onShowOwn: () => void;
  onCustomize: () => void;
}

/** The left side: the badges that someone has, and for the user the ones they can still get. */
export const BadgeList = ({ user, owned, earnable, selectedId, onSelect, onShowOwn, onCustomize }: BadgeListProps) => (
  <div className={styles.panel}>
    <HeadingLevel
      component={
        <div className={styles.header}>
          <BadgeListTitle user={user} />

          <Text variant="body-sm/medium" color="text-subtle">
            {intl.string(user ? t.BADGE_DIRECTORY_SUBTITLE_FOR_USER : t.BADGE_DIRECTORY_SUBTITLE)}
          </Text>
        </div>
      }
    >
      <ScrollerThin className={styles.scroller}>
        {owned.length > 0 && (
          <BadgeGrid
            id="badges-owned"
            label={
              user
                ? intl.formatToPlainString(t.BADGE_DIRECTORY_THEIR_BADGES, { username: getDisplayName(user) })
                : intl.string(t.BADGE_DIRECTORY_YOUR_BADGES)
            }
            badges={owned}
            selectedId={selectedId}
            onSelect={onSelect}
          />
        )}

        {earnable.length > 0 && (
          <BadgeGrid
            id="badges-earnable"
            heading={intl.string(t.BADGE_DIRECTORY_AVAILABLE_TO_EARN)}
            badges={earnable}
            selectedId={selectedId}
            onSelect={onSelect}
          />
        )}
      </ScrollerThin>

      <div className={styles.footer}>
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          text={intl.string(user ? t.BADGE_DIRECTORY_VIEW_YOUR_BADGES : t.BADGE_DIRECTORY_CUSTOMIZE_YOUR_BADGES)}
          onClick={user ? onShowOwn : onCustomize}
        />
      </div>
    </HeadingLevel>
  </div>
);
