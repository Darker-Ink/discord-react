import type { TypingStyle } from '@discord/core';
import { intl } from '@discord/i18n';
import clsx from 'clsx';
import { LoadingDots, Text } from 'discord-mana';
import { getTypingMessage, hasOwnEmojis } from '@/features/typing-indicator/lib/typingStyle';
import { TypingEmojis } from './TypingEmojis';
import styles from './TypingPreview.module.css';

interface TypingPreviewProps {
  style: TypingStyle;
  name: string;
  size: 'small' | 'medium';
}

/** What others see while someone types. */
export const TypingPreview = ({ style, name, size }: TypingPreviewProps) => {
  const isSmall = size === 'small';

  return (
    <div className={clsx(styles.row, styles[size])}>
      <div className={styles.leading}>
        {hasOwnEmojis(style) ? (
          <TypingEmojis style={style} className={styles.emojis} />
        ) : (
          <LoadingDots className={styles.dots} dotRadius={3.5} themed />
        )}
      </div>

      <Text
        className={styles.text}
        variant={isSmall ? 'body-xs/medium' : 'body-sm/medium'}
        color={isSmall ? 'text-subtle' : 'text-muted'}
        lineClamp={1}
      >
        {intl.format(getTypingMessage(style), { name })}
      </Text>
    </div>
  );
};
