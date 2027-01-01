import type { TypingEmoji } from '@discord/core';
import { useState, type RefObject } from 'react';
import { EMOJI_COUNT } from '@/features/typing-indicator/lib/typingStyle';
import { PLACEHOLDER_ICONS } from '@/features/typing-indicator/lib/placeholderIcons';
import type { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { EmojiSlot } from './EmojiSlot';
import styles from './EmojiSlots.module.css';

const pickIcons = () => PLACEHOLDER_ICONS.toSorted(() => Math.random() - 0.5).slice(0, EMOJI_COUNT);

interface EmojiSlotsProps {
  emojis: (TypingEmoji | null)[];
  picker: ReturnType<typeof useEmojiPicker>;
  firstSlotRef: RefObject<HTMLDivElement | null>;
  onChange: (index: number, emoji: TypingEmoji) => void;
}

/** The three emoji, each with a picker of its own. */
export const EmojiSlots = ({ emojis, picker, firstSlotRef, onChange }: EmojiSlotsProps) => {
  const [icons] = useState(pickIcons);

  return (
    <div className={styles.slots}>
      {icons.map((icon, index) => (
        <EmojiSlot
          key={index}
          slotRef={index === 0 ? firstSlotRef : undefined}
          index={index}
          emoji={emojis[index]}
          placeholder={icon}
          picker={picker}
          onChange={(emoji) => onChange(index, emoji)}
        />
      ))}
    </div>
  );
};
