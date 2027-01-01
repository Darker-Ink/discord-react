import { intl, t } from '@discord/i18n';
import { ArrowLargeLeftIcon, Button, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './StepCard.module.css';

interface StepCardProps {
  /** What's over the bar at the bottom, usually something that scrolls. */
  children: ReactNode;

  /** Next to the button that goes on. */
  help: ReactNode;

  /** The button that goes on. */
  action: ReactNode;

  /** Missing on the first step. */
  onBack?: () => void;
}

/** A step of the questions for new members. */
export const StepCard = ({ children, help, action, onBack }: StepCardProps) => (
  <div className={styles.card}>
    {children}

    <div className={styles.bar}>
      <div>
        {onBack && (
          <Button
            variant="secondary"
            text={intl.string(t.BACK)}
            icon={ArrowLargeLeftIcon}
            iconPosition="start"
            onClick={onBack}
          />
        )}
      </div>

      <div className={styles.forward}>
        <Text className={styles.help} variant="body-xs/normal" color="text-muted">
          {help}
        </Text>

        {action}
      </div>
    </div>
  </div>
);
