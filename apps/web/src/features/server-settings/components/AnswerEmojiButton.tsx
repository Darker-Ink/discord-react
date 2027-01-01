import { useRef } from 'react';
import { CircleXIcon, Clickable, Emoji, EmojiButton, EmojiIntention } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import type { OnboardingAnswer } from '@/features/server-settings/lib/onboarding';
import { useDefaultChannel } from '@/shared/hooks/useDefaultChannel';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import styles from './AnswerEmojiButton.module.css';

interface AnswerEmojiButtonProps {
  emoji: OnboardingAnswer['emoji'];
  onChange: (emoji: OnboardingAnswer['emoji']) => void;
  guildId: string;
}

/** A small box that opens the emoji picker. Once there's an emoji, it can be removed from the corner. */
export const AnswerEmojiButton = ({ emoji, onChange, guildId }: AnswerEmojiButtonProps) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const picker = useEmojiPicker(useDefaultChannel(guildId));

  return (
    <div ref={boxRef} className={styles.box}>
      <EmojiPopout
        {...picker}
        targetRef={boxRef}
        position="bottom"
        pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
        guildId={guildId}
        onSelect={({ id, name, animated }) => onChange({ id, name, animated })}
      >
        {({ onClick, 'aria-controls': controls }, { isShown }) =>
          emoji ? (
            <Clickable
              aria-label={intl.string(t.CHAT_INPUT_BUTTON_INSERT_EMOJI)}
              aria-expanded={isShown}
              aria-controls={controls}
              onClick={onClick}
            >
              <Emoji
                className={styles.emoji}
                emojiId={emoji.id}
                emojiName={emoji.name ?? ''}
                animated={emoji.animated}
                alt=""
              />
            </Clickable>
          ) : (
            <EmojiButton active={isShown} aria-controls={controls} focusProps={{}} onClick={onClick} />
          )
        }
      </EmojiPopout>

      {emoji && (
        <Clickable className={styles.remove} aria-label={intl.string(t.REMOVE)} onClick={() => onChange(null)}>
          <CircleXIcon size="xs" color="currentColor" />
        </Clickable>
      )}
    </div>
  );
};
