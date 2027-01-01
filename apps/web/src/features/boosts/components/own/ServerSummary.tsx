import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BoostGemIcon, GuildIcon, Text } from 'discord-mana';
import { getLevelName } from '@/features/boosts/lib/levelName';
import styles from './ServerSummary.module.css';

/** A server with its boosts and level. */
export const ServerSummary = ({ guild }: { guild: Guild }) => (
  <div className={styles.server}>
    <GuildIcon className={styles.icon} guild={guild} size={GuildIcon.Sizes.MEDIUM} />

    <div className={styles.details}>
      <Text tag="span" variant="heading-sm/semibold" color="text-default">
        {guild.name}
      </Text>

      <div className={styles.stats}>
        <div className={styles.count}>
          <BoostGemIcon size="custom" width={14} height={14} color="var(--guild-boosting-pink-refresh)" />

          <Text variant="body-xs/semibold" color="text-subtle">
            {intl.format(t.PREMIUM_GUILD_PERKS_MODAL_HEADER_SUBSCRIPTION_COUNT, {
              subscriptions: guild.premium_subscription_count ?? 0,
            })}
          </Text>
        </div>

        {guild.premium_tier > 0 && (
          <>
            <div className={styles.dot} />

            <Text variant="body-xs/semibold" color="text-subtle">
              {getLevelName(guild.premium_tier)}
            </Text>
          </>
        )}
      </div>
    </div>
  </div>
);
