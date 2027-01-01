import { CircleCheckIcon, CircleErrorIcon, Text } from 'discord-mana';
import type { StatusLine } from '@/features/boosts/lib/powerupStatus';
import styles from './StatusText.module.css';

/** Whether the server has a perk, or when it loses it. */
export const StatusText = ({ isEnding, text }: StatusLine) => {
  const Icon = isEnding ? CircleErrorIcon : CircleCheckIcon;

  return (
    <div className={styles.status}>
      <Icon size="xs" color={isEnding ? 'var(--status-warning)' : 'var(--status-positive)'} />

      <Text variant="body-sm/semibold" color={isEnding ? 'text-feedback-warning' : 'text-feedback-positive'}>
        {text}
      </Text>
    </div>
  );
};
