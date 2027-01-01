import type { Badge, BadgeTier, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Divider, HiddenVisually, LockIcon, Text } from 'discord-mana';
import { useId } from 'react';
import { getDisplayName } from '@/shared/lib/names';
import styles from './BadgeTiers.module.css';

interface BadgeTiersProps {
  badge: Badge;

  /** Whose badge it is. The user's when it's missing. */
  owner?: User;

  /** The user can't get more levels with the Nitro they have. */
  isLocked: boolean;
}

const Tier = ({ tier, isDimmed, isLocked }: { tier: BadgeTier; isDimmed: boolean; isLocked: boolean }) => {
  const isOwned = tier.owned === true;
  const icon = tier.simple_icon_url ?? tier.complex_icon_static_url;
  const milestone = !isOwned && isLocked ? intl.string(t.BADGE_DIRECTORY_LOCKED) : tier.milestone_text;

  return (
    <div role="listitem" className={styles.tier}>
      {icon && (
        <img src={icon} alt="" aria-hidden draggable={false} className={clsx(styles.icon, isDimmed && styles.dimmed)} />
      )}

      <div className={styles.text}>
        {tier.name && (
          <Text variant="body-xs/semibold" color={isOwned ? 'text-default' : 'text-muted'}>
            {tier.name}
          </Text>
        )}

        {milestone && (
          <Text variant="body-xs/normal" color={isOwned ? 'text-subtle' : 'text-muted'}>
            {!isOwned && <LockIcon size="xxs" color="currentColor" className={styles.lock} aria-hidden />}
            {milestone}
          </Text>
        )}
      </div>

      <HiddenVisually>
        {intl.string(isOwned ? t.BADGE_DIRECTORY_UNLOCKED : t.BADGE_DIRECTORY_NOT_UNLOCKED_YET)}
      </HiddenVisually>
    </div>
  );
};

/** All levels of a badge. */
export const BadgeTiers = ({ badge, owner, isLocked }: BadgeTiersProps) => {
  const headingId = useId();

  return (
    <div className={styles.tiers}>
      {owner && (
        <>
          <Divider />

          <Text id={headingId} variant="body-sm/medium">
            {intl.formatToPlainString(t.BADGE_DIRECTORY_PROGRESS_FOR_USER, { username: getDisplayName(owner) })}
          </Text>
        </>
      )}

      <div
        role="list"
        aria-label={owner ? undefined : badge.name}
        aria-labelledby={owner ? headingId : undefined}
        className={styles.grid}
      >
        {badge.tiers.map((tier) => (
          <Tier key={tier.key} tier={tier} isDimmed={badge.owned && !tier.owned} isLocked={isLocked} />
        ))}
      </div>
    </div>
  );
};
