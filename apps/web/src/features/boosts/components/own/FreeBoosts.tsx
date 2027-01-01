import { isBoostOnCooldown, type BoostSlot } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BoostGemIcon, Button, Text } from 'discord-mana';
import picture from '@/features/boosts/assets/boost-gem-card.png';
import { boostModals } from '@/features/boosts/modals';
import { CooldownText } from './CooldownText';
import styles from './FreeBoosts.module.css';
import { OwnBoostRow } from './OwnBoostRow';

/** The boosts that aren't in a server. */
export const FreeBoosts = ({ slots }: { slots: BoostSlot[] }) => {
  const count = { numUnappliedGuildBoostSlots: slots.length };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.intro}>
          <div className={styles.gem}>
            <img className={styles.picture} src={picture} alt="" />
            <div className={styles.badge}>{slots.length}</div>
          </div>

          <div className={styles.details}>
            <Text tag="span" variant="heading-sm/semibold" color="text-default">
              {intl.format(t.GUILD_BOOSTING_USER_SETTINGS_HEADING_UNAPPLIED_GUILD_BOOST_HEADING_V2, count)}
            </Text>

            <Text variant="body-xs/semibold" color="text-subtle">
              {intl.format(t.GUILD_BOOSTING_USER_SETTINGS_HEADING_UNAPPLIED_GUILD_BOOST_SUBHEADING, count)}
            </Text>
          </div>
        </div>

        <Button
          size="sm"
          icon={BoostGemIcon}
          text={intl.string(t.GUILD_BOOSTING_USER_SETTINGS_BOOST_ANY_SERVER)}
          onClick={() => void boostModals.pickBoostedServer.open()}
        />
      </div>

      {slots.map((slot) => (
        <OwnBoostRow key={slot.id}>
          {isBoostOnCooldown(slot) && slot.cooldown_ends_at ? (
            <CooldownText end={Date.parse(slot.cooldown_ends_at)} />
          ) : (
            <Text variant="body-sm/medium" color="text-subtle">
              {intl.string(t.GUILD_BOOSTING_USER_SETTINGS_UNAPPLIED_GUILD_BOOST_DESCRIPTION)}
            </Text>
          )}
        </OwnBoostRow>
      ))}
    </div>
  );
};
