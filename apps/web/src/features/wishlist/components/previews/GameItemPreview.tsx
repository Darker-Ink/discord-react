import type { WishlistItem } from '@discord/core';
import clsx from 'clsx';
import { getImageURL } from '@/shared/lib/cdn';
import styles from './GameItemPreview.module.css';

/** Something from a game's shop, over its background. */
export const GameItemPreview = ({ item: { sku }, isHighlighted }: { item: WishlistItem; isHighlighted: boolean }) => {
  const pictures = sku?.tenant_metadata?.social_layer;
  const picture = pictures?.card_image_asset_id ?? sku?.thumbnail_asset_id;

  if (!sku || !picture) {
    return null;
  }

  const getURL = (asset: string, size: number) => getImageURL(`app-assets/${sku.application_id}`, asset, { size });
  const background = pictures?.card_background_image_asset_id;

  return (
    <div className={clsx(styles.card, isHighlighted && styles.highlighted)}>
      {background && (
        <div className={styles.background} style={{ backgroundImage: `url("${getURL(background, 1024)}")` }} />
      )}

      <img className={styles.picture} src={getURL(picture, 512)} alt="" draggable={false} />
    </div>
  );
};
