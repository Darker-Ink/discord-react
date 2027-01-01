import { CircleErrorIcon, Text } from 'discord-mana';
import styles from './FormError.module.css';

export const FormError = ({ error }: { error: string | null }) => {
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
