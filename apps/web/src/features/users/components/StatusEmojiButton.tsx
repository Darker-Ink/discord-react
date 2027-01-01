import { intl, t } from '@discord-react/intl';
import { Emoji, EmojiButton, EmojiIntention } from 'discord-mana';
import { useRef } from 'react';
import type { CustomStatus } from '@/features/users/lib/customStatus';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import styles from './StatusEmojiButton.module.css';

interface StatusEmojiButtonProps {
  emoji: CustomStatus['emoji'];
  onChange: (emoji: CustomStatus['emoji']) => void;
}

/** Shows the emoji of the status, and picks another one. */
export const StatusEmojiButton = ({ emoji, onChange }: StatusEmojiButtonProps) => {
  const ref = useRef<HTMLElement>(null);
  const picker = useEmojiPicker();

  const label = emoji
    ? intl.formatToPlainString(t.CUSTOM_STATUS_EMOJI_BUTTON_SELECTED_EMOJI_A11Y_LABEL, { currentValue: emoji.name })
    : intl.string(t.CUSTOM_STATUS_EMOJI_BUTTON_NO_EMOJI_A11Y_LABEL);

  return (
    <EmojiPopout
      {...picker}
      targetRef={ref}
      pickerIntention={EmojiIntention.STATUS}
      position="left"
      align="top"
      onSelect={({ id, name, animated }) => onChange({ id, name, animated })}
    >
      {({ onClick, 'aria-controls': controls }, { isShown }) => (
        <EmojiButton
          ref={ref}
          className={styles.button}
          active={isShown}
          spriteSize={24}
          focusProps={{}}
          onClick={onClick}
          aria-label={label}
          aria-controls={controls}
        >
          {emoji && (
            <Emoji className={styles.emoji} emojiId={emoji.id} emojiName={emoji.name} animated={emoji.animated} />
          )}
        </EmojiButton>
      )}
    </EmojiPopout>
  );
};
