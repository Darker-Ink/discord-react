import type { GiftCode } from '@discord/core';
import giftBox from '@/features/gifts/assets/gift-box.svg';
import { getGiftName } from '@/features/gifts/lib/giftNames';
import { getStoreImageURL } from '@/shared/lib/cdn';
import styles from './GiftPicture.module.css';

/** The box that it's in, or else what the store shows for it. */
export const GiftPicture = ({ gift }: { gift: GiftCode }) => {
  const { gift_style: style, store_listing: listing } = gift;

  if (typeof style === 'number') {
    return (
      <div className={styles.wrapping}>
        <img className={styles.box} src={giftBox} alt="" />
      </div>
    );
  }

  return (
    <div className={styles.listing}>
      {listing?.thumbnail ? (
        <img
          className={styles.image}
          src={getStoreImageURL(listing.sku.application_id, listing.thumbnail.id, 600)}
          alt={listing.sku.name}
        />
      ) : (
        <div className={styles.name}>{getGiftName(gift)}</div>
      )}
    </div>
  );
};
