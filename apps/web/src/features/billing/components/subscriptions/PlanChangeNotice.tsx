import { DiscordURL, getNitroPlanId, isBoughtInStore, type Subscription } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, CircleErrorIcon } from 'discord-mana';
import { openDiscord } from '@/features/billing/lib/openDiscord';
import { getPlanName } from '@/features/billing/lib/planText';
import styles from './PlanChangeNotice.module.css';

/** Another plan starts with the next payment. */
export const PlanChangeNotice = ({ subscription }: { subscription: Subscription }) => {
  const nextPlanId = subscription.renewal_mutations && getNitroPlanId(subscription.renewal_mutations);

  if (!nextPlanId || nextPlanId === getNitroPlanId(subscription)) {
    return null;
  }

  return (
    <div className={styles.notice}>
      <CircleErrorIcon size="custom" width={14} height={14} color="currentColor" className={styles.icon} />

      <div className={styles.text}>
        {intl.format(t.PREMIUM_PENDING_PLAN_CHANGE_NOTICE, {
          planName: getPlanName(nextPlanId) ?? '',
          date: new Date(subscription.current_period_end),
        })}
      </div>

      {!isBoughtInStore(subscription) && (
        <Anchor className={styles.cancel} onClick={() => openDiscord(DiscordURL.Subscriptions)}>
          {intl.string(t.CANCEL)}
        </Anchor>
      )}
    </div>
  );
};
