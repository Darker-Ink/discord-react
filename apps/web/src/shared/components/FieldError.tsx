import { clsx } from 'clsx';
import { CircleErrorIcon, Text } from 'discord-mana';
import styles from './FieldError.module.css';

interface FieldErrorProps {
  error: string | null;
  className?: string;
}

export const FieldError = ({ error, className }: FieldErrorProps) => {
  return (
    error && (
      <div className={clsx(styles.error, className)} role="alert">
        <CircleErrorIcon size="xs" color="currentColor" />

        <Text variant="body-sm/medium" color="currentColor">
          {error}
        </Text>
      </div>
    )
  );
};
