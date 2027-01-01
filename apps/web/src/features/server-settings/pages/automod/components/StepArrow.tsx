import type { IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './StepArrow.module.css';

/** Between two steps. */
export const StepArrow = ({ icon: Icon }: { icon: ComponentType<IconProps<'color'>> }) => (
  <div className={styles.arrow}>
    <Icon className={styles.icon} color="currentColor" />
  </div>
);
