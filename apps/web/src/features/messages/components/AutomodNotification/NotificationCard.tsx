import { Text, type IconProps, type TextColor } from 'discord-mana';
import type { ComponentType, ReactNode } from 'react';
import styles from './NotificationCard.module.css';

const TONES = {
  neutral: 'text-default',
  positive: 'text-feedback-positive',
  critical: 'text-feedback-critical',
} satisfies Record<string, TextColor>;

interface NotificationCardProps {
  icon: ComponentType<IconProps>;
  tone?: keyof typeof TONES;
  title: string;
  description?: ReactNode;

  /** Smaller and below the title, like when it began. */
  details?: ReactNode;

  actions?: ReactNode;
}

export const NotificationCard = ({
  icon: Icon,
  tone = 'neutral',
  title,
  description,
  details,
  actions,
}: NotificationCardProps) => (
  <div className={styles.card}>
    <div className={styles.content}>
      <div className={styles.header}>
        <div className={styles.title}>
          <Icon size="xs" color={`var(--${TONES[tone]})`} />

          <Text variant="body-md/semibold" color={TONES[tone]}>
            {title}
          </Text>
        </div>

        {details}
      </div>

      {description && (
        <Text variant="body-md/normal" color="text-muted">
          {description}
        </Text>
      )}
    </div>

    {actions && <div className={styles.actions}>{actions}</div>}
  </div>
);
