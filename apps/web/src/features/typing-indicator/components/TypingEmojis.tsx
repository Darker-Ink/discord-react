import { TypingAnimation, type TypingStyle } from '@discord/core';
import clsx from 'clsx';
import { Emoji } from 'discord-mana';
import { getEmojiKey } from '@/features/typing-indicator/lib/typingStyle';
import styles from './TypingEmojis.module.css';

const ANIMATIONS: Record<number, string | undefined> = {
  [TypingAnimation.Pulse]: styles.pulse,
  [TypingAnimation.Ring]: styles.ring,
  [TypingAnimation.Wave]: styles.wave,
};

interface TypingEmojisProps {
  style: TypingStyle;
  className?: string;
}

/** Someone's three emoji, in place of the dots. */
export const TypingEmojis = ({
  style: { emojis = [], animation = TypingAnimation.None },
  className,
}: TypingEmojisProps) => (
  // The key starts the animation of all three at the same time.
  <div key={emojis.map(getEmojiKey).join(':')} className={clsx(styles.emojis, className)} aria-hidden>
    {emojis.map((emoji, index) => (
      <Emoji
        key={index}
        className={clsx(styles.emoji, ANIMATIONS[animation])}
        emojiId={emoji.custom_emoji_id}
        emojiName={emoji.unicode_emoji}
        animated={emoji.animated}
        shouldAnimate
        canSelect={false}
        size="reaction"
      />
    ))}
  </div>
);
