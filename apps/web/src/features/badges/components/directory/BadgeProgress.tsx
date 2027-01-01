import { getCurrentTier, getNextTier, type Badge, type BadgeTier } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ProgressBar, Text } from 'discord-mana';
import { useId } from 'react';
import styles from './BadgeProgress.module.css';

const TierIcon = ({ tier }: { tier: BadgeTier | undefined }) => {
  const url = tier?.simple_icon_url ?? tier?.complex_icon_static_url;

  return url && <img src={url} alt="" aria-hidden draggable={false} className={styles.icon} />;
};

/** How far it is from the level that the user has to the next one. */
export const BadgeProgress = ({ badge }: { badge: Badge }) => {
  const hintId = useId();
  const next = getNextTier(badge);
  const progress = badge.progress?.[0];
  const threshold = progress?.threshold ?? next?.requirements?.[0]?.threshold;
  const hint = progress?.progress_helper_text;

  const label = hint
    ? { 'aria-labelledby': hintId }
    : { 'aria-label': intl.string(t.BADGE_DIRECTORY_NEXT_LEVEL_PROGRESS) };

  return (
    <div className={styles.section}>
      <Text variant="body-sm/medium" color="text-default">
        {intl.string(t.BADGE_DIRECTORY_YOUR_PROGRESS)}
      </Text>

      <div className={styles.row}>
        <TierIcon tier={getCurrentTier(badge)} />

        <div className={styles.bar}>
          {hint && (
            <Text id={hintId} variant="body-sm/medium">
              {hint}
            </Text>
          )}

          {threshold ? (
            <ProgressBar
              {...label}
              size="md"
              value={progress?.current ?? 0}
              minValue={progress?.floor ?? 0}
              maxValue={threshold}
              className={styles.progress}
            />
          ) : (
            progress && <ProgressBar {...label} size="md" isIndeterminate className={styles.progress} />
          )}
        </div>

        <TierIcon tier={next} />
      </div>
    </div>
  );
};
