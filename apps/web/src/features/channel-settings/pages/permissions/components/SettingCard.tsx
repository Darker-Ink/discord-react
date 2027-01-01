import { clsx } from 'clsx';
import { Switch, Text, type IconProps } from 'discord-mana';
import type { ComponentType, ReactNode } from 'react';
import styles from './SettingCard.module.css';

interface SettingCardProps {
  icon: ComponentType<IconProps<'color'>>;
  title: string;
  description: string;
  isActive: boolean;

  /** Without it there's nothing to switch on. */
  onChange?: () => void;

  children?: ReactNode;
}

export const SettingCard = ({ icon: Icon, title, description, isActive, onChange, children }: SettingCardProps) => (
  <div className={clsx(styles.card, isActive && styles.active)}>
    <div className={styles.summary}>
      <div className={styles.header}>
        <Icon size="custom" width={20} height={20} color="currentColor" className={styles.icon} />

        <Text variant="body-md/semibold" className={styles.title}>
          {title}
        </Text>

        {onChange && <Switch aria-label={title} checked={isActive} onChange={onChange} />}
      </div>

      <Text variant="body-xs/normal" color="text-default" className={styles.description}>
        {description}
      </Text>
    </div>

    <div className={styles.content}>{children}</div>
  </div>
);
