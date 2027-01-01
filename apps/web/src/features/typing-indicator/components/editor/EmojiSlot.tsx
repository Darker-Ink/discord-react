import type { TypingEmoji } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Emoji, EmojiIntention } from 'discord-mana';
import { useRef, type RefObject } from 'react';
import type { PLACEHOLDER_ICONS } from '@/features/typing-indicator/lib/placeholderIcons';
import { EMOJI_COUNT } from '@/features/typing-indicator/lib/typingStyle';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import { useClientStore } from '@/shared/hooks/useClientStore';
import type { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import styles from './EmojiSlot.module.css';

interface EmojiSlotProps {
  index: number;
  emoji: TypingEmoji | null;
  placeholder: (typeof PLACEHOLDER_ICONS)[number];
  picker: ReturnType<typeof useEmojiPicker>;
  slotRef?: RefObject<HTMLDivElement | null>;
  onChange: (emoji: TypingEmoji) => void;
}

/** One of the three emoji. A click opens the emoji picker. */
export const EmojiSlot = ({ index, emoji, placeholder: Placeholder, picker, slotRef, onChange }: EmojiSlotProps) => {
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = slotRef ?? ownRef;
  const { custom_emoji_id: emojiId, unicode_emoji: character } = emoji ?? {};

  const customName = useClientStore('expressions', ({ usableEmojis }) => {
    return emojiId
      ? Object.values(usableEmojis)
          .flat()
          .find(({ id }) => id === emojiId)?.name
      : undefined;
  });

  const place = { slot: index + 1, total: EMOJI_COUNT };

  const label = emoji
    ? intl.formatToPlainString(t.CUSTOM_TYPING_INDICATOR_EMOJI_SLOT_FILLED_A11Y_LABEL, {
        ...place,
        emojiName: character ?? customName ?? intl.string(t.EMOJI),
      })
    : intl.formatToPlainString(t.CUSTOM_TYPING_INDICATOR_EMOJI_SLOT_EMPTY_A11Y_LABEL, place);

  return (
    <EmojiPopout
      {...picker}
      targetRef={ref}
      position="bottom"
      align="right"
      pickerIntention={EmojiIntention.TYPING_INDICATOR}
      onSelect={({ id, name, animated }) => onChange(id ? { custom_emoji_id: id, animated } : { unicode_emoji: name })}
    >
      {(trigger, { isShown }) => (
        <Clickable
          {...trigger}
          innerRef={ref}
          className={clsx(styles.slot, isShown && styles.active)}
          aria-label={label}
        >
          {emoji ? (
            <Emoji
              className={styles.emoji}
              emojiId={emojiId}
              emojiName={character}
              animated={emoji.animated}
              shouldAnimate
            />
          ) : (
            <Placeholder size="refresh_sm" color="currentColor" className={styles.placeholder} />
          )}
        </Clickable>
      )}
    </EmojiPopout>
  );
};
