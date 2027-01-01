import {
  compareSnowflakes,
  getKnownPlan,
  getNitroPlanId,
  isBoostPlan,
  isBoughtInStore,
  NitroType,
  PlanInterval,
  type Entitlement,
  type Subscription,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { BoostGemIcon, FieldSet, Heading, NitroWheelIcon, Text } from 'discord-mana';
import { useEffect } from 'react';
import { getPlanName } from '@/features/billing/lib/planText';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './Credits.module.css';
import { NothingCard } from './NothingCard';

const getColor = (planId: string) => {
  if (isBoostPlan(planId)) {
    return styles.boost;
  }

  switch (getKnownPlan(planId)?.nitroType) {
    case NitroType.Basic:
      return styles.basic;

    case NitroType.Classic:
      return styles.classic;

    default:
      return styles.nitro;
  }
};

/** When a credit is used, or what it's waiting for. */
const getNote = (planId: string, planName: string, subscription: Subscription | undefined) => {
  if (isBoostPlan(planId) || (subscription && isBoughtInStore(subscription))) {
    return undefined;
  }

  const ownPlan = getKnownPlan(subscription ? (getNitroPlanId(subscription) ?? '') : '');

  return subscription && ownPlan && ownPlan.nitroType === getKnownPlan(planId)?.nitroType
    ? intl.formatToPlainString(t.PREMIUM_SUBSCRIPTION_CREDIT_APPLIED_ON, {
        date: new Date(subscription.pause_ends_at ?? subscription.current_period_end),
      })
    : intl.formatToPlainString(t.PREMIUM_SUBSCRIPTION_CREDIT_APPLIED_MISMATCHED_PLAN, { planName });
};

interface CreditRowProps {
  planId: string;
  count: number;
  subscription: Subscription | undefined;
}

const CreditRow = ({ planId, count, subscription }: CreditRowProps) => {
  const planName = getPlanName(planId) ?? '';
  const note = getNote(planId, planName, subscription);
  const Icon = isBoostPlan(planId) ? BoostGemIcon : NitroWheelIcon;

  return (
    <div className={styles.credit}>
      <div className={clsx(styles.icon, getColor(planId))}>
        <Icon size="md" color="currentColor" />
      </div>

      <div className={styles.details}>
        <Heading variant="heading-sm/semibold">{intl.format(t.PREMIUM_SUBSCRIPTION_CREDIT, { planName })}</Heading>

        {note && (
          <Heading variant="heading-xs/semibold" color="text-default" className={styles.note}>
            {note}
          </Heading>
        )}
      </div>

      <Text variant="body-md/semibold" color="none" className={styles.count}>
        {intl.format(t.PREMIUM_SUBSCRIPTION_CREDIT_COUNT_MONTHS, { count })}
      </Text>
    </div>
  );
};

const NONE: Entitlement[] = [];

/** Months from gifts and the like, which are used before the user pays again. */
export const Credits = ({ subscription }: { subscription: Subscription | undefined }) => {
  const entitlements = useClientStore('billing', (state) => state.credits.value) ?? NONE;

  useEffect(() => void client.billing.loadCredits({ force: true }), []);

  const unused = entitlements
    .filter((entitlement) => entitlement.subscription_plan && entitlement.parent_id && !entitlement.consumed)
    .toSorted((a, b) => compareSnowflakes(a.id, b.id));

  const byPlan = Object.entries(Object.groupBy(unused, ({ subscription_plan: plan }) => plan!.id)).filter(
    ([planId]) => getKnownPlan(planId)?.interval === PlanInterval.Month,
  );

  return (
    <FieldSet
      label={intl.string(t.BILLING_SUBSCRIPTION_CREDIT)}
      description={intl.string(t.BILLING_ACCOUNT_CREDIT_DESCRIPTION_WITH_PROMOTION)}
    >
      {byPlan.length > 0 ? (
        <div className={styles.credits}>
          {byPlan.map(([planId, credits = []]) => (
            <CreditRow key={planId} planId={planId} count={credits.length} subscription={subscription} />
          ))}
        </div>
      ) : (
        <NothingCard text={intl.string(t.USER_SETTINGS_NO_SUBSCRIPTION_CREDIT)} />
      )}
    </FieldSet>
  );
};
