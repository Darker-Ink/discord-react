import {
  getDisplayName,
  getGiftPlan,
  getKnownPlan,
  NitroSkuId,
  NitroType,
  PlanInterval,
  type GiftCode,
  type User,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getGiftName } from './giftNames';
import type { ReactNode } from 'react';

/** `open` is for a wrapped gift that nobody looked into yet. */
export type AcceptStep = 'open' | 'confirm' | 'success' | 'error';

export const isWrapped = ({ gift_style: style }: GiftCode) => typeof style === 'number';

const getWrappedHeader = (gift: GiftCode) => {
  const sender = getDisplayName(gift.user ?? undefined);
  const plan = getGiftPlan(gift);

  if (plan?.interval === PlanInterval.Month && plan.interval_count > 1) {
    return intl.formatToPlainString(t.GIFT_SUBSCRIPTION_INFO_MULTI_MONTH, {
      sender,
      intervalCount: plan.interval_count,
    });
  }

  return intl.formatToPlainString(t.GIFT_SUBSCRIPTION_INFO, {
    sender,

    timeInterval: intl.string(
      plan?.interval === PlanInterval.Month
        ? t.PREMIUM_SUBSCRIPTION_INTERVAL_MONTH
        : t.PREMIUM_SUBSCRIPTION_INTERVAL_YEAR,
    ),
  });
};

export const getAcceptHeader = (step: AcceptStep, gift: GiftCode, user: User | null): string => {
  const skuName = getGiftName(gift) ?? '';
  const isPlan = Boolean(getGiftPlan(gift));

  if (step === 'error') {
    return intl.formatToMarkdownString(t.GIFT_CONFIRMATION_HEADER_FAIL, {});
  }

  if (step === 'success') {
    return isPlan
      ? intl.formatToPlainString(t.GIFT_CONFIRMATION_HEADER_SUCCESS_NITRO, { skuName })
      : intl.string(t.GIFT_CONFIRMATION_HEADER_SUCCESS);
  }

  if (step === 'open') {
    return intl.formatToPlainString(t.GIFT_RECIPIENT_INFO, { recipientDisplayName: getDisplayName(user ?? undefined) });
  }

  if (isWrapped(gift)) {
    return getWrappedHeader(gift);
  }

  return isPlan
    ? intl.formatToPlainString(t.GIFT_CONFIRMATION_HEADER_CONFIRM_NITRO, { skuName })
    : intl.string(t.GIFT_CONFIRMATION_HEADER_CONFIRM);
};

const getSuccessText = (gift: GiftCode, skuName: string) => {
  const plan = getGiftPlan(gift);

  if (!plan) {
    return intl.formatToPlainString(t.GIFT_CONFIRMATION_BODY_SUCCESS, { skuName });
  }

  const isMonths = plan.interval === PlanInterval.Month;
  const values = { intervalCount: plan.interval_count };
  const nitroType = getKnownPlan(plan.id)?.nitroType;

  if (gift.sku_id === NitroSkuId.Nitro || nitroType === NitroType.Nitro) {
    return intl.formatToPlainString(
      isMonths
        ? t.GIFT_CONFIRMATION_BODY_SUCCESS_PREMIUM_TIER_2_MONTHLY
        : t.GIFT_CONFIRMATION_BODY_SUCCESS_PREMIUM_TIER_2_YEARLY,
      values,
    );
  }

  if (nitroType === NitroType.Classic) {
    return intl.formatToPlainString(
      isMonths
        ? t.GIFT_CONFIRMATION_BODY_SUCCESS_PREMIUM_TIER_1_MONTHLY
        : t.GIFT_CONFIRMATION_BODY_SUCCESS_PREMIUM_TIER_1_YEARLY,
      values,
    );
  }

  return intl.string(t.GIFT_CONFIRMATION_BODY_SUCCESS_GENERIC);
};

/** What accepting does or did. Errors have a text of their own. */
export const getAcceptText = (step: AcceptStep, gift: GiftCode): ReactNode => {
  const skuName = getGiftName(gift) ?? '';
  const plan = getGiftPlan(gift);

  if (step === 'success') {
    return getSuccessText(gift, skuName);
  }

  if (!plan) {
    return intl.formatToPlainString(t.GIFT_CONFIRMATION_BODY_CONFIRM, { skuName });
  }

  return intl.format(
    plan.interval === PlanInterval.Month
      ? t.GIFT_CONFIRMATION_BODY_SUBSCRIPTION_MONTHLY_CONFIRM
      : t.GIFT_CONFIRMATION_BODY_SUBSCRIPTION_YEARLY_CONFIRM,
    { skuName, intervalCount: plan.interval_count },
  );
};

export const getAcceptButton = (step: AcceptStep, gift: GiftCode) => {
  switch (step) {
    case 'error':
      return t.GIFT_CONFIRMATION_BUTTON_FAIL;

    case 'success':
      return t.GIFT_CONFIRMATION_BUTTON_SUBSCRIPTION_SUCCESS;

    case 'open':
      return t.GIFT_OPEN_PROMPT;

    default:
      if (isWrapped(gift)) {
        return t.GIFT_CODE_AUTH_ACCEPT;
      }

      return getGiftPlan(gift) ? t.GIFT_CONFIRMATION_BUTTON_CONFIRM_SUBSCRIPTION : t.GIFT_CONFIRMATION_BUTTON_CONFIRM;
  }
};
