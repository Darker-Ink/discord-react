import clsx from 'clsx';
import { Button, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { getMessageSize } from '@/features/call/lib/messageSize';
import styles from './TileMessage.module.css';

interface TileMessageProps {
  /** Of the tile, in pixels. */
  width: number;

  title?: ReactNode;
  description?: ReactNode;
  errorCode?: string;

  /** The address of a picture. Small tiles don't show it. */
  artwork?: string;

  buttonText?: string;
  onButtonClick?: () => void;
}

/** Why a tile has no video, and what to do about it. */
export const TileMessage = (props: TileMessageProps) => {
  const { width, title, description, errorCode, artwork, buttonText, onButtonClick } = props;
  const size = getMessageSize(width);

  return (
    <div className={styles.message}>
      {artwork && <div className={clsx(styles.artwork, styles[size])} style={{ backgroundImage: `url(${artwork})` }} />}

      {title && (
        <Text className={styles.title} variant="body-md/semibold" color="none">
          {title}
        </Text>
      )}

      {errorCode && (
        <Text className={styles.errorCode} variant="body-sm/semibold" color="text-muted" selectable>
          {errorCode}
        </Text>
      )}

      {description && (!errorCode || size !== 'small') && (
        <Text className={styles.description} variant="body-sm/medium" color="none">
          {description}
        </Text>
      )}

      {buttonText && (
        <div className={styles.button}>
          <Button
            variant="secondary"
            size={size === 'small' ? 'sm' : 'md'}
            text={buttonText}
            onClick={(event) => {
              event.stopPropagation();
              onButtonClick?.();
            }}
          />
        </div>
      )}
    </div>
  );
};
