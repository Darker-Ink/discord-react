import type { ComponentType } from 'react';
import type { IconProps } from 'discord-mana';
import styles from './IconTile.module.css';

/** An icon on a rounded background. */
export const IconTile = ({ icon: Icon }: { icon: ComponentType<IconProps<'color'>> }) => (
  <div className={styles.tile}>
    <Icon size="md" color="currentColor" />
  </div>
);
