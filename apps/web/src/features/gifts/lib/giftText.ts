import {
  canAcceptOwnGift,
  getGiftPlan,
  isForNewSubscribers,
  isGiftClaimed,
  NitroType,
  PlanInterval,
  type GiftCode,
  type User,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getGiftName } from './giftNames';
import type { ReactNode } from 'react';
import { openSettings } from '@/features/settings';
import { getUserTag } from '@/shared/lib/names';

export interface GiftView {
  gift: GiftCode;

  /** Whether the user made the link. */
  isOwn: boolean;

  user: User | null;

  /** What the giver wrote. */
  message?: string;
}

const hasNitro = (user: User | null) => (user?.premium_type ?? NitroType.None) !== NitroType.None;

const isRefused = ({ gift, user }: GiftView) => isForNewSubscribers(gift) && hasNitro(user);

export const canAcceptGift = (view: GiftView) => {
  const { gift, isOwn, user } = view;

  return (
    !gift.redeemed &&
    !isGiftClaimed(gift) &&
    Boolean(user?.verified) &&
    !(isOwn && !canAcceptOwnGift(gift)) &&
    !isRefused(view)
  );
};

export const getGiftTitle = ({ gift, isOwn, message }: GiftView, userName: string) => {
  if (message !== undefined && !isOwn) {
    return intl.formatToPlainString(t.GIFT_RECIPIENT_NOTIFICATION, { recipientDisplayName: userName });
  }

  if (getGiftPlan(gift)) {
    return intl.string(isOwn ? t.GIFT_EMBED_TITLE_SUBSCRIPTION_SELF : t.GIFT_EMBED_TITLE_SUBSCRIPTION);
  }

  return intl.string(isOwn ? t.GIFT_EMBED_TITLE_SELF : t.GIFT_EMBED_TITLE);
};

/** A link that gives the same thing to many people. */
const getGiveawayText = (gift: GiftCode, skuName: string) => {
  const { user, max_uses: count } = gift;
  const isPlan = Boolean(getGiftPlan(gift));

  if (user) {
    const username = getUserTag(user);

    return isPlan
      ? intl.format(t.GIFT_EMBED_BODY_SUBSCRIPTION_GIVEAWAY, { username, maxUses: count, skuName })
      : intl.format(t.GIFT_EMBED_BODY_GIVEAWAY, { username, totalCopies: count, skuName });
  }

  return isPlan
    ? intl.formatToPlainString(t.GIFT_EMBED_BODY_SUBSCRIPTION_NO_USER_GIVEAWAY, { maxUses: count, skuName })
    : intl.formatToPlainString(t.GIFT_EMBED_BODY_NO_USER_GIVEAWAY, { totalCopies: count, skuName });
};

const getPlanText = ({ user, ...gift }: GiftCode, skuName: string) => {
  const plan = getGiftPlan(gift);

  if (!plan) {
    return undefined;
  }

  const isMonths = plan.interval === PlanInterval.Month;
  const values = { skuName, intervalCount: plan.interval_count };

  if (user) {
    return intl.format(
      isMonths ? t.GIFT_EMBED_BODY_SUBSCRIPTION_DEFAULT_MONTHS : t.GIFT_EMBED_BODY_SUBSCRIPTION_DEFAULT_YEARS,
      { ...values, username: getUserTag(user) },
    );
  }

  return intl.format(
    isMonths
      ? t.GIFT_EMBED_BODY_SUBSCRIPTION_NO_USER_DEFAULT_MONTHS
      : t.GIFT_EMBED_BODY_SUBSCRIPTION_NO_USER_DEFAULT_YEARS,
    values,
  );
};

const getOwnText = (gift: GiftCode, skuName: string) => {
  return canAcceptOwnGift(gift)
    ? intl.string(t.GIFT_EMBED_BODY_SELF)
    : intl.formatToPlainString(t.GIFT_EMBED_BODY_SELF_NOT_REDEEMABLE, { skuName });
};

export const getGiftText = (view: GiftView): ReactNode => {
  const { gift, isOwn, user, message } = view;
  const skuName = getGiftName(gift);

  if (!skuName) {
    return intl.string(t.LOADING);
  }

  if (!isOwn && message !== undefined && !gift.redeemed) {
    return null;
  }

  if (gift.redeemed) {
    return intl.string(t.GIFT_EMBED_BODY_CLAIMED_SELF_SUBSCRIPTION);
  }

  if (isGiftClaimed(gift)) {
    return intl.string(t.GIFT_EMBED_BODY_CLAIMED_OTHER);
  }

  if (!user?.verified) {
    return intl.format(t.GIFT_EMBED_BODY_REQUIRES_VERIFICATION, { onClick: () => openSettings('account_panel') });
  }

  if (isOwn) {
    return getOwnText(gift, skuName);
  }

  if (isRefused(view)) {
    return intl.string(t.GIFT_EMBED_BODY_SUBSCRIPTION_ALREADY_ACTIVE);
  }

  if (gift.max_uses > 1) {
    return getGiveawayText(gift, skuName);
  }

  return (
    getPlanText(gift, skuName) ??
    (gift.user
      ? intl.format(t.GIFT_EMBED_BODY_DEFAULT, { username: getUserTag(gift.user) })
      : intl.string(t.GIFT_EMBED_BODY_NO_USER_DEFAULT))
  );
};

export const getCopiesLeftText = (gift: GiftCode) => {
  return intl.format(getGiftPlan(gift) ? t.GIFT_EMBED_SUBSCRIPTIONS_LEFT : t.GIFT_EMBED_COPIES_LEFT, {
    remaining: gift.max_uses - gift.uses,
    total: gift.max_uses,
  });
};
