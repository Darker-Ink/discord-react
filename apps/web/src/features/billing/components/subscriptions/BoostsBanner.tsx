import {
  areBoostsCanceled,
  DiscordURL,
  getNitroPlanId,
  SubscriptionStatus,
  type Subscription,
  type SubscriptionInvoice,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Button, TextButton } from 'discord-mana';
import wordmark from '@/features/billing/assets/subscriptions/boosts-wordmark.svg';
import canceledWordmark from '@/features/billing/assets/subscriptions/boosts-wordmark-canceled.svg';
import { openDiscord } from '@/features/billing/lib/openDiscord';
import { getBoostsText } from '@/features/billing/lib/subscriptionText';
import { openSettings } from '@/features/settings/lib/openSettings';
import styles from './BoostsBanner.module.css';

interface BoostsBannerProps {
  subscription: Subscription;
  invoice: SubscriptionInvoice;
}

/** The boosts that the user pays for. */
export const BoostsBanner = ({ subscription, invoice }: BoostsBannerProps) => {
  const { status } = subscription;
  const isCanceled = areBoostsCanceled(subscription);
  const isPastDue = status === SubscriptionStatus.PastDue;
  const isPaused = status === SubscriptionStatus.Paused || status === SubscriptionStatus.PausePending;

  return (
    <div
      className={clsx(
        styles.banner,
        isPaused && styles.paused,
        isPastDue && styles.failed,
        isCanceled && styles.canceled,
      )}
    >
      <div className={styles.background} />
      <div className={styles.picture} />

      <div className={styles.details}>
        <img
          className={styles.wordmark}
          src={isCanceled ? canceledWordmark : wordmark}
          width={184}
          height={17}
          alt={intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_TITLE)}
        />

        <div>{getBoostsText(subscription, invoice)}</div>
      </div>

      <div className={styles.actions}>
        {!isCanceled && isPastDue && !getNitroPlanId(subscription) && (
          <TextButton
            variant="always-white"
            text={intl.string(t.CANCEL)}
            onClick={() => openDiscord(DiscordURL.Subscriptions)}
          />
        )}

        <Button
          variant="overlay-primary"
          size="sm"
          text={intl.string(t.PREMIUM_GUILD_PERKS_MODAL_MANAGE_YOUR_SUBSCRIPTIONS)}
          onClick={() => openSettings('premium_guild_subscriptions_panel')}
        />
      </div>
    </div>
  );
};
