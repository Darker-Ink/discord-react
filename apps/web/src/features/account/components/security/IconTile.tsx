import type { ComponentType } from 'react';
import clsx from 'clsx';
import type { IconProps } from 'discord-mana';
import styles from './IconTile.module.css';

interface IconTileProps {
  icon: ComponentType<IconProps<'color'>>;
  size?: 'md' | 'lg';
}

/** An icon on a rounded background. */
export const IconTile = ({ icon: Icon, size = 'md' }: IconTileProps) => (
  <div className={clsx(styles.tile, styles[size])}>
    <Icon className={styles.icon} size="custom" color="currentColor" />
  </div>
);
