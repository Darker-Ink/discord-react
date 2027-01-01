import { PowerupSku, type Powerup } from '@discord/core';
import clsx from 'clsx';
import { usePowerupImage } from '@/features/boosts/hooks/usePowerupImage';
import styles from './PowerupImage.module.css';

interface PowerupImageProps {
  powerup: Powerup;
  isPlaying?: boolean;
  className?: string;
}

export const PowerupImage = ({ powerup, isPlaying, className }: PowerupImageProps) => (
  <img
    className={clsx(styles.image, powerup.skuId === PowerupSku.RoleStyles && styles.narrow, className)}
    src={usePowerupImage(powerup, isPlaying)}
    alt=""
  />
);
