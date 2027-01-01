import { getKnownPlan } from '@core/account/subscriptions';
import { GiftCodeFlags } from '@core/constants';
import { hasFlag } from '@core/lib';
import type { GiftCode, Giftable, GiftPlan } from '@core/types';

const GIFT_LINK =
  /(?: |^|https?:\/\/)(?:discord\.gift|discord(?:app)?\.com\/gifts|promos\.discord\.gg|discord\.com\/billing\/promotions)\/(?:\?code=)?([a-z0-9-]+)/gi;

const MAX_LINKS = 3;

const GROUP = '[abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789]';

const TYPED_CODE = new RegExp(
  `^(?:WUMP-?)?(${[
    `(?:${GROUP}{4}-?){3}${GROUP}{4}`,
    `(?:${GROUP}{4}-?){5}${GROUP}{4}`,
    `(?:${GROUP}{5}-?){2}${GROUP}{5}`,
    '[a-zA-Z]{4}-?[a-zA-Z0-9]{4}-?[a-zA-Z]{4}',
  ].join('|')})$`,
);

/** The gifts that a text links to, at most three. */
export const getGiftCodes = (text: string | null | undefined) => {
  const codes = [...(text ?? '').matchAll(GIFT_LINK)].map(([, code]) => code!.replace(/[^a-z0-9]/gi, ''));

  return [...new Set(codes.filter(Boolean))].slice(0, MAX_LINKS);
};

/** The code in what someone typed or pasted, which may be a link. Null when it can't be one. */
export const parseGiftCode = (text: string) => {
  const code = text.trim().split('/').pop()?.match(TYPED_CODE)?.[1];

  return code ? code.replaceAll('-', '') : null;
};

export const getGiftLink = (code: string) => `https://discord.gift/${code}`;

export const isGiftClaimed = ({ uses, max_uses: max }: GiftCode) => uses >= max;

export const isGiftExpired = ({ expires_at: end }: GiftCode, now = Date.now()) => {
  return Boolean(end) && Date.parse(end!) < now;
};

/** These can only be accepted on Discord's own page. */
export const needsPaymentSource = (gift: GiftCode) => hasFlag(gift.flags ?? 0, GiftCodeFlags.PaymentSourceRequired);

export const canAcceptOwnGift = (gift: GiftCode) => !hasFlag(gift.flags ?? 0, GiftCodeFlags.NotForSelf);

export const isForNewSubscribers = (gift: GiftCode) => hasFlag(gift.flags ?? 0, GiftCodeFlags.NoExistingSubscription);

/** Null when it isn't for Nitro. */
export const getGiftPlan = ({
  subscription_plan: plan,
  subscription_plan_id: planId,
}: Pick<GiftCode, 'subscription_plan' | 'subscription_plan_id'>): Pick<
  GiftPlan,
  'id' | 'interval' | 'interval_count'
> | null => {
  if (plan) {
    return plan;
  }

  const known = planId ? getKnownPlan(planId) : undefined;

  return known ? { id: planId!, interval: known.interval, interval_count: known.intervalCount } : null;
};

export interface GiftGroup {
  key: string;
  skuId: string;
  planId: string | null;
  style: number | null;
  gifts: Giftable[];
}

export const getGiftGroupKey = (skuId: string, planId: string | null, style?: number | null) => {
  return [skuId, planId ?? '', style ?? ''].join(':');
};

/** Two of the same gift are one entry. */
export const groupGiftables = (gifts: Giftable[]): GiftGroup[] => {
  const groups = new Map<string, GiftGroup>();

  for (const gift of gifts) {
    if (gift.gift_code_batch_id) {
      continue;
    }

    const planId = gift.subscription_plan?.id ?? null;
    const style = gift.gift_style ?? null;
    const key = getGiftGroupKey(gift.sku_id, planId, style);
    const group = groups.get(key) ?? { key, skuId: gift.sku_id, planId, style, gifts: [] };

    groups.set(key, { ...group, gifts: [...group.gifts, gift] });
  }

  return [...groups.values()];
};
