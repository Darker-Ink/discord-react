import {
  GameItemStatus,
  PaymentSourceType,
  PlanInterval,
  ReceiptStatus,
  RefundPolicy,
  SubscriptionType,
  isBoostPlan,
  type Receipt,
} from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { getPlanName } from './planText';

/** Ways to pay that can only be used once. */
const SINGLE_SOURCES = new Set<number>([
  PaymentSourceType.PaysafeCard,
  PaymentSourceType.GrabPay,
  PaymentSourceType.Giropay,
  PaymentSourceType.Przelewy24,
  PaymentSourceType.Sofort,
  PaymentSourceType.Bancontact,
  PaymentSourceType.Eps,
  PaymentSourceType.Ideal,
]);

const getSubscriptionText = ({ id, payments, sku, subscription }: Receipt) => {
  if (!subscription) {
    return undefined;
  }

  const { type, plans, plan_name: planName, interval } = subscription;
  const source = payments.find((payment) => payment.id === id)?.payment_source;
  const isSingle = source ? SINGLE_SOURCES.has(source.type) : false;

  switch (type) {
    case SubscriptionType.Nitro:
      return plans
        .map(({ plan_id: planId, quantity }) => {
          const name = getPlanName(planId, { isSingle });

          return name && quantity > 1 && isBoostPlan(planId) ? `${quantity}x ${name}` : name;
        })
        .filter(Boolean)
        .join(', ');

    case SubscriptionType.Guild:
      return planName
        ? intl.formatToPlainString(
            interval === PlanInterval.Year ? t.YEARLY_GUILD_SUBSCRIPTION : t.MONTHLY_GUILD_SUBSCRIPTION,
            { planName },
          )
        : undefined;

    case SubscriptionType.Application:
      return sku?.application
        ? intl.formatToPlainString(t.MONTHLY_APPLICATION_SUBSCRIPTION_V2, { tier: sku.name })
        : intl.string(t.APPLICATION_SUBSCRIPTION_FROM_DELETED_APPLICATION);

    default:
      return undefined;
  }
};

/** What was bought. */
export const getReceiptText = (receipt: Receipt) => {
  if (receipt.subscription) {
    return getSubscriptionText(receipt) || receipt.description;
  }

  return receipt.guild_product?.delisted ? intl.string(t.GUILD_PRODUCT_BILLING_DELISTED_PRODUCT) : receipt.description;
};

export interface ReceiptTag {
  text: PlainMessage;
  color: 'green' | 'red' | 'grey' | 'yellow';
}

const GAME_ITEM_TAGS: Record<number, ReceiptTag> = {
  [GameItemStatus.Claimed]: { text: t.BILLING_TAG_CLAIMED, color: 'green' },
  [GameItemStatus.Unclaimed]: { text: t.BILLING_TAG_UNCLAIMED, color: 'yellow' },
  [GameItemStatus.Redeemed]: { text: t.BILLING_TAG_REDEEMED, color: 'green' },
  [GameItemStatus.Failed]: { text: t.BILLING_TAG_FAILED, color: 'red' },
};

const STATUS_TAGS: Record<number, ReceiptTag> = {
  [ReceiptStatus.Pending]: { text: t.BILLING_TAG_PENDING, color: 'grey' },
  [ReceiptStatus.Failed]: { text: t.BILLING_TAG_FAILED, color: 'red' },
  [ReceiptStatus.Reversed]: { text: t.BILLING_TAG_REVERSED, color: 'red' },
  [ReceiptStatus.Canceled]: { text: t.BILLING_TAG_CANCELED, color: 'red' },
  [ReceiptStatus.PartiallyRefunded]: { text: t.BILLING_TAG_PARTIALLY_REFUNDED, color: 'green' },
  [ReceiptStatus.Refunded]: { text: t.BILLING_TAG_REFUNDED, color: 'green' },
};

/** What's special about it. Nothing when it was simply paid. */
export const getReceiptTag = ({ status, game_item: gameItem }: Receipt): ReceiptTag | undefined => {
  if (gameItem && status === ReceiptStatus.Paid) {
    return GAME_ITEM_TAGS[gameItem.status] ?? { text: t.ACTION_NEEDED, color: 'yellow' };
  }

  return STATUS_TAGS[status];
};

/** Where Discord's support takes questions about payments. */
export const getBillingSupportURL = () =>
  `https://support.discord.com/hc/${intl.currentLocale.toLowerCase()}/requests/new?ticket_form_id=360000118612`;

/** Whether the money can be asked back, and how. */
export const getRefundText = ({ policy, eligible, window: limit }: NonNullable<Receipt['refund']>) => {
  const supportURL = getBillingSupportURL();

  if (!limit) {
    return policy === RefundPolicy.GameItem
      ? intl.format(t.BILLING_APPLICATION_CONSUMABLE_REFUND_TEXT_UNABLE, { supportURL })
      : intl.string(t.BILLING_COLLECTIBLES_REFUND_TEXT_UNABLE);
  }

  const dateLimit = limit.days;

  switch (policy) {
    case RefundPolicy.Nitro:
      return eligible
        ? intl.format(t.BILLING_PREMIUM_REFUND_TEXT, { dateLimit, supportURL })
        : intl.formatToPlainString(t.BILLING_PREMIUM_REFUND_TEXT_UNABLE, { dateLimit });

    case RefundPolicy.Gift:
      return eligible
        ? intl.format(t.BILLING_GIFT_REFUND_TEXT, { dateLimit, supportURL })
        : intl.formatToPlainString(t.BILLING_GIFT_REFUND_TEXT_UNABLE, { dateLimit });

    default:
      return eligible
        ? intl.format(t.BILLING_APPLICATION_REFUND_POLICY_TEXT, { dateLimit, supportURL })
        : intl.formatToPlainString(t.BILLING_APPLICATION_REFUND_POLICY_TEXT_UNABLE, { dateLimit });
  }
};
