import { NitroSkuId, type GiftCode, type Giftable } from '@discord/core';
import { intl, t } from '@discord/i18n';

const NITRO_NAMES = {
  [NitroSkuId.Basic]: t.PREMIUM_TIER_0,
  [NitroSkuId.Classic]: t.PREMIUM_TIER_1,
  [NitroSkuId.Nitro]: t.PREMIUM_TIER_2,
};

const getNitroName = (skuId: string) => {
  const name = NITRO_NAMES[skuId as keyof typeof NITRO_NAMES];

  return name ? intl.string(name) : null;
};

export const getGiftName = (gift: GiftCode) => gift.store_listing?.sku.name ?? getNitroName(gift.sku_id);

export const getGiftableName = (gift: Giftable) => gift.sku?.name ?? getNitroName(gift.sku_id);
