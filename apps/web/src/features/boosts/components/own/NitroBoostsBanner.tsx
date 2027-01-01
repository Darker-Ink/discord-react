import { DiscordURL, HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, GradientWrapper, NitroWheelIcon, Text } from 'discord-mana';
import picture from '@/features/boosts/assets/boost-gem-card.png';
import { openDiscord } from '@/features/billing';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './NitroBoostsBanner.module.css';

/** How many come with Nitro. */
const INCLUDED = { count: 2, boostCount: 2 };

/** Says that Nitro has boosts, for someone without it. The button goes to Discord's page. */
export const NitroBoostsBanner = () => (
  <GradientWrapper color="nitro-pink" className={styles.banner}>
    <div className={styles.intro}>
      <img className={styles.picture} src={picture} alt="" />

      <div className={styles.details}>
        <Text tag="span" variant="heading-sm/semibold" color="text-default">
          {intl.format(t.GUILD_BOOSTING_USER_SETTINGS_GET_BOOSTS_WITH_NITRO, INCLUDED)}
        </Text>

        <div className={styles.note}>
          <NitroWheelIcon size="custom" width={14} height={14} color="currentColor" />

          <Text variant="body-xs/semibold" color="text-subtle">
            {intl.format(t.GUILD_BOOSTING_USER_SETTINGS_NITRO_BOOSTS_MEMBERSHIP_SUBTITLE, {
              ...INCLUDED,
              helpdeskArticle: helpArticle(HelpArticle.ServerBoosts),
            })}
          </Text>
        </div>
      </div>
    </div>

    <Button
      variant="expressive"
      size="sm"
      icon={NitroWheelIcon}
      text={intl.string(t.PREMIUM_SETTINGS_GET)}
      onClick={() => openDiscord(DiscordURL.Nitro)}
    />
  </GradientWrapper>
);
