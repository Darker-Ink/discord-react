import { SkuProductLine, type WishlistItem } from '@discord/core';
import { ThemeAwareNitroWishlistingWumpusRive, type APIProfileUser } from 'discord-mana';
import { getCollectibles } from '@/features/wishlist/lib/items';
import { BundlePreview } from './BundlePreview';
import { CollectiblePreview } from './CollectiblePreview';
import { GameItemPreview } from './GameItemPreview';
import styles from './ItemPreview.module.css';

interface ItemPreviewProps {
  item: WishlistItem;
  owner: APIProfileUser;

  /** Plays what moves, on the owner's own avatar and name. */
  isHighlighted: boolean;
}

/** What's on a wishlist, as a picture. */
export const ItemPreview = ({ item, owner, isHighlighted }: ItemPreviewProps) => {
  const collectibles = getCollectibles(item);

  if (item.sku_product_line === SkuProductLine.Nitro) {
    return <ThemeAwareNitroWishlistingWumpusRive className={styles.nitro} fit="contain" />;
  }

  if (item.sku_product_line === SkuProductLine.GameItem) {
    return <GameItemPreview item={item} isHighlighted={isHighlighted} />;
  }

  if (item.bundle_items) {
    return <BundlePreview item={item} owner={owner} isHighlighted={isHighlighted} />;
  }

  return collectibles.length > 0 ? (
    <CollectiblePreview collectible={collectibles[0]} owner={owner} isHighlighted={isHighlighted} />
  ) : null;
};
