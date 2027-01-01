import { getSnowflakeTime, isBoostOnCooldown, type BoostSlot } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, Text } from 'discord-mana';
import { openBoosts } from '@/features/boosts/lib/boostPage';
import { getBoostPerkText } from '@/features/boosts/lib/boostPerkText';
import { closeSettings } from '@/features/settings/lib/openSettings';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './BoostedServer.module.css';
import { BoostMenu } from './BoostMenu';
import { OwnBoostRow } from './OwnBoostRow';
import { ServerSummary } from './ServerSummary';

interface BoostedServerProps {
  guildId: string;
  slots: BoostSlot[];
}

/** A server and the boosts that the user gave it. */
export const BoostedServer = ({ guildId, slots }: BoostedServerProps) => {
  const guild = useGuild(guildId);

  const getText = ({ id, premium_guild_subscription: boost }: BoostSlot) => {
    return (
      getBoostPerkText(id, guild?.premium_tier ?? 0) ??
      intl.formatToPlainString(t.PREMIUM_GUILD_SUBSCRIPTION_DURATION_SHORTENED, {
        date: new Date(boost ? getSnowflakeTime(boost.id) : 0),
      })
    );
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        {guild ? (
          <>
            <ServerSummary guild={guild} />

            <Button
              variant="secondary"
              size="sm"
              text={intl.string(t.NAVIGATE_TO_GUILD)}
              onClick={() => {
                closeSettings();
                openBoosts(guildId);
              }}
            />
          </>
        ) : (
          <Heading variant="heading-sm/semibold" color="text-default">
            {intl.string(t.GUILD_BOOSTING_USER_SETTINGS_APPLIED_GUILD_BOOST_UNKNOWN_GUILD)}
          </Heading>
        )}
      </div>

      {slots.map((slot) => (
        <OwnBoostRow key={slot.id} menu={<BoostMenu slot={slot} />}>
          <Text variant="body-sm/medium" color="text-subtle">
            {getText(slot)}
          </Text>

          {isBoostOnCooldown(slot) && slot.cooldown_ends_at && (
            <>
              <div className={styles.dot} />

              <Text variant="body-sm/medium" color="text-feedback-info">
                {intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_BOOST_COOLDOWN, {
                  date: new Date(slot.cooldown_ends_at).toLocaleDateString(intl.currentLocale),
                })}
              </Text>
            </>
          )}
        </OwnBoostRow>
      ))}
    </div>
  );
};
