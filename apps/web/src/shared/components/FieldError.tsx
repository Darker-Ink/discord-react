import { CircleErrorIcon, Text } from 'discord-mana';
import styles from './FieldError.module.css';

export const FieldError = ({ error }: { error: string | null }) => {
  return (
    error && (
      <div className={styles.error} role="alert">
        <CircleErrorIcon size="xs" color="currentColor" />

        <Text variant="body-sm/medium" color="currentColor">
          {error}
        </Text>
      </div>
    )
  );
};
