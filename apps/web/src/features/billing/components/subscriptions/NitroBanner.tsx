import {
  DiscordURL,
  getKnownPlan,
  getNitroPlanId,
  isBoughtInStore,
  isNitroCanceled,
  NitroType,
  SubscriptionStatus,
  type Subscription,
  type SubscriptionInvoice,
} from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { clsx } from 'clsx';
import { Button, TextButton, Tooltip } from 'discord-mana';
import basicWordmark from '@/features/billing/assets/subscriptions/basic-wordmark.svg';
import classicWordmark from '@/features/billing/assets/subscriptions/classic-wordmark.svg';
import discordWordmark from '@/features/billing/assets/subscriptions/discord-wordmark.svg';
import nitroWordmark from '@/features/billing/assets/subscriptions/nitro-wordmark.svg';
import { openDiscord } from '@/features/billing/lib/openDiscord';
import { getStoreLinks } from '@/features/billing/lib/storeLinks';
import { getNitroText } from '@/features/billing/lib/subscriptionText';
import styles from './NitroBanner.module.css';

interface NitroBannerProps {
  subscription: Subscription;
  planId: string;
  invoice: SubscriptionInvoice;
}

const KINDS: Record<number, 'basic' | 'classic' | 'nitro'> = {
  [NitroType.Basic]: 'basic',
  [NitroType.Classic]: 'classic',
  [NitroType.Nitro]: 'nitro',
};

const NAMES: Record<string, PlainMessage> = { basic: t.PREMIUM_TIER_0, classic: t.PREMIUM_TIER_1 };

const openSubscriptions = () => openDiscord(DiscordURL.Subscriptions);

const WordMark = ({ kind }: { kind: 'basic' | 'classic' | 'nitro' }) =>
  kind === 'nitro' ? (
    <img className={styles.nitroName} src={nitroWordmark} width={77} height={32} alt={intl.string(t.PREMIUM)} />
  ) : (
    <div className={styles.wordmark}>
      <img src={discordWordmark} width={41} height={16} alt={intl.string(NAMES[kind])} />
      <img className={styles.kind} src={kind === 'basic' ? basicWordmark : classicWordmark} height={19} alt="" />
    </div>
  );

interface ActionsProps {
  first?: PlainMessage;
  second?: PlainMessage;
  onSecond?: () => void;

  /** Why the second one can't be used now. */
  disabledReason?: PlainMessage;
}

/** All of them open Discord's own page. */
const Actions = ({ first, second, onSecond = openSubscriptions, disabledReason }: ActionsProps) => (
  <div className={styles.actions}>
    {first && <TextButton variant="always-white" text={intl.string(first)} onClick={openSubscriptions} />}

    {second && (
      <Tooltip text={disabledReason && intl.string(disabledReason)} shouldShow={Boolean(disabledReason)}>
        <div>
          <Button
            variant="overlay-primary"
            size="sm"
            text={intl.string(second)}
            disabled={Boolean(disabledReason)}
            onClick={onSecond}
          />
        </div>
      </Tooltip>
    )}
  </div>
);

const getSwitchDisabledReason = (subscription: Subscription) => {
  const { trial_ends_at: trialEnd, renewal_mutations: changes } = subscription;

  if (trialEnd) {
    return t.PREMIUM_SWITCH_PLAN_DISABLED_IN_TRIAL;
  }

  if (!changes) {
    return undefined;
  }

  return getNitroPlanId(changes) === getNitroPlanId(subscription)
    ? t.PREMIUM_SWITCH_PLAN_DISABLED_PENDING_MUTATION_PREMIUM_GUILD_SUBSCRIPTION
    : t.PREMIUM_SWITCH_PLAN_DISABLED_PENDING_MUTATION_PLAN;
};

const getActions = (subscription: Subscription): ActionsProps => {
  if (isBoughtInStore(subscription)) {
    return {
      second: t.BILLING_MANAGE_SUBSCRIPTION,
      onSecond: () => openDiscord(getStoreLinks(subscription).subscriptions),
    };
  }

  if (isNitroCanceled(subscription)) {
    return { second: t.RESUBSCRIBE };
  }

  switch (subscription.status) {
    case SubscriptionStatus.PausePending:
      return { first: t.PREMIUM_CANCEL_CONFIRM_BUTTON, second: t.CANCEL_PAUSE };

    case SubscriptionStatus.Paused:
      return { first: t.PREMIUM_CANCEL_OR_EXTEND_PAUSE_SUBSCRIPTION, second: t.RESUME };

    case SubscriptionStatus.PastDue:
      return { first: t.CANCEL, second: t.PAST_DUE_CTA };

    default:
      return {
        first: t.CANCEL,
        second: t.PREMIUM_SWITCH_PLANS,
        disabledReason: getSwitchDisabledReason(subscription),
      };
  }
};

/** The user's Nitro. */
export const NitroBanner = ({ subscription, planId, invoice }: NitroBannerProps) => {
  const { status } = subscription;
  const kind = KINDS[getKnownPlan(planId)?.nitroType ?? NitroType.Nitro];
  const isCanceled = isNitroCanceled(subscription);
  const isPaused = status === SubscriptionStatus.Paused || status === SubscriptionStatus.PausePending;

  return (
    <div
      className={clsx(
        styles.banner,
        styles[kind],
        isPaused && styles.paused,
        isCanceled && styles.canceled,
        !isCanceled && status === SubscriptionStatus.PastDue && styles.failed,
      )}
    >
      <div className={styles.background} />

      <div className={styles.content}>
        <div className={styles.picture} />

        <div className={styles.details}>
          <WordMark kind={kind} />
          <div className={styles.text}>{getNitroText(subscription, planId, invoice)}</div>
        </div>
      </div>

      <Actions {...getActions(subscription)} />
    </div>
  );
};
