import { CollectibleType, type WishlistCollectible, type WishlistItem } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** The decorations and the like that an item is made of. More than one is a bundle. */
export const getCollectibles = ({ collectibles_item: single, bundle_items: bundle }: WishlistItem) => {
  return bundle ?? (single ? [single] : []);
};

export const findCollectible = <T>(collectibles: WishlistCollectible[], type: number) => {
  return collectibles.find((collectible) => collectible.type === type) as (WishlistCollectible & T) | undefined;
};

const PRODUCT_LABELS: Record<number, typeof t.COLLECTIBLES_NAMEPLATE_PRODUCT_A11Y> = {
  [CollectibleType.AvatarDecoration]: t.COLLECTIBLES_AVATAR_DECORATION_PRODUCT_A11Y,
  [CollectibleType.ProfileEffect]: t.COLLECTIBLES_PROFILE_EFFECT_PRODUCT_A11Y,
  [CollectibleType.Nameplate]: t.COLLECTIBLES_NAMEPLATE_PRODUCT_A11Y,
};

/** Its name, with what it is. */
export const getItemLabel = (item: WishlistItem) => {
  const collectibles = getCollectibles(item);
  const product = item.sku?.name ?? item.sku_name;
  const label = collectibles.length === 1 && PRODUCT_LABELS[collectibles[0].type];

  return label ? intl.formatToPlainString(label, { product }) : product;
};
