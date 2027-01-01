import { isBoughtInStore } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, ButtonGroup } from 'discord-mana';
import { useEffect } from 'react';
import { useNitroSubscriptions } from '@/features/billing';
import { openSettings } from '@/features/settings';
import hero from '@/features/nitro/assets/nitro-hero.svg';
import title from '@/features/nitro/assets/nitro-title.svg';
import { MonthPrice } from '@/features/nitro/components/MonthPrice';
import { PerkList } from '@/features/nitro/components/PerkList';
import { openNitro } from '@/features/nitro/lib/openNitro';
import { client } from '@/shared/lib/client';
import styles from './OwnNitroCard.module.css';

/** What the user has, with the way to what they pay for it. */
export const OwnNitroCard = () => {
  const [subscription] = useNitroSubscriptions();

  useEffect(() => void client.billing.loadSubscriptions(), []);

  return (
    <div className={styles.card}>
      <div className={styles.details}>
        <img className={styles.title} src={title} alt={intl.string(t.PREMIUM)} />
        {subscription && !isBoughtInStore(subscription) && <MonthPrice tier="nitro" />}
        <PerkList tier="nitro" />

        <ButtonGroup fullWidth direction="vertical" className={styles.actions}>
          <Button
            variant="overlay-primary"
            fullWidth
            text={intl.string(t.PREMIUM_SETTINGS_NAVIGATE_TO_HOME_CTA_V2)}
            onClick={openNitro}
          />

          <Button
            variant="overlay-secondary"
            fullWidth
            text={intl.string(t.PREMIUM_SETTINGS_NATIGATE_TO_SUBSCRIPTIONS_CTA)}
            onClick={() => openSettings('subscriptions_panel')}
          />
        </ButtonGroup>
      </div>

      <div className={styles.picture}>
        <img src={hero} alt="" />
      </div>
    </div>
  );
};
