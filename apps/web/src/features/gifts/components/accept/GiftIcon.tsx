import type { GiftCode } from '@discord/core';
import { UnknownGameIcon } from 'discord-mana';
import { getNitroPicture } from '@/features/gifts/lib/giftPictures';
import styles from './GiftIcon.module.css';

interface GiftIconProps {
  gift: Pick<GiftCode, 'sku_id'>;
  size?: 'medium' | 'large';
}

/** Nitro's own picture, or a gamepad for everything else. */
export const GiftIcon = ({ gift, size = 'large' }: GiftIconProps) => {
  const picture = getNitroPicture(gift.sku_id);

  return picture ? (
    <img className={styles[size]} src={picture} alt="" />
  ) : (
    <UnknownGameIcon size="custom" color="currentColor" className={styles[size]} />
  );
};
