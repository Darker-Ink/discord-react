import { CircleErrorIcon, Text, tokens } from 'discord-mana';
import styles from './StarterError.module.css';

/** Why the first message of a new thread can't be sent. */
export const StarterError = ({ error }: { error?: string }) => (
  <div className={styles.row} data-is-shown={error !== undefined || undefined}>
    {error && (
      <div className={styles.error} role="alert">
        <CircleErrorIcon size="xs" color={tokens.colors.TEXT_FEEDBACK_CRITICAL.css} />

        <Text variant="body-sm/medium" color="text-feedback-critical">
          {error}
        </Text>
      </div>
    )}
  </div>
);
