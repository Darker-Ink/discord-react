import { getMaxBoosts, Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallRightIcon, Clickable, Text } from 'discord-mana';
import { openBoosts } from '@/features/boosts';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import styles from './BoostGoal.module.css';
import { BoostGoalMenu } from './BoostGoalMenu';

interface BoostGoalProps {
  guild: Guild;
  height: number;
}

/** Less than this looks wrong with a round end. */
const LOW_PERCENT = 5;

/** How many boosts the server has of all that it can use. */
export const BoostGoal = ({ guild, height }: BoostGoalProps) => {
  const canManage = useGuildPermissions(guild.id).can(Permissions.ManageGuild);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <BoostGoalMenu guild={guild} onClose={onClose} />
  ));

  const appliedBoostCount = guild.premium_subscription_count ?? 0;
  const maxBoostCount = getMaxBoosts(guild);
  const isReached = appliedBoostCount >= maxBoostCount;
  const percent = Math.min((appliedBoostCount / maxBoostCount) * 100, 100);

  return (
    <li style={{ height }}>
      <Clickable
        className={styles.goal}
        focusProps={{ offset: { left: 10, right: 4 } }}
        onClick={() => openBoosts(guild.id)}
        onContextMenu={(event) => {
          if (canManage) {
            event.stopPropagation();
            openContextMenu(event);
          }
        }}
      >
        <div className={styles.content}>
          <div className={styles.track} />

          <div
            className={clsx(styles.progress, percent <= LOW_PERCENT && styles.low)}
            style={{ width: `calc(${percent}% - 4px)` }}
          />

          <div className={styles.texts}>
            <div className={styles.text}>
              <Text className={styles.label} variant="body-xs/semibold">
                {intl.string(t.SKILL_TREES_PROGRESS_BAR_SIDEBAR_DISPLAY_HEADER)}
              </Text>

              {isReached && (
                <Text className={styles.label} variant="body-xs/semibold">
                  {'\u{1F389}'}
                </Text>
              )}
            </div>

            <div className={clsx(styles.text, styles.count)}>
              <Text className={styles.label} variant="body-xs/semibold">
                {isReached
                  ? intl.formatToPlainString(t.SKILL_TREES_PROGRESS_BAR_SIDEBAR_DISPLAY_DESCRIPTION_MAX, {
                      appliedBoostCount,
                    })
                  : intl.formatToPlainString(t.SKILL_TREES_PROGRESS_BAR_SIDEBAR_DISPLAY_DESCRIPTION, {
                      appliedBoostCount,
                      maxBoostCount,
                    })}
              </Text>

              <ChevronSmallRightIcon size="custom" width={12} height={12} color="var(--text-default)" />
            </div>
          </div>
        </div>
      </Clickable>

      {contextMenu}
    </li>
  );
};
