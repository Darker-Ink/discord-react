import { useRef } from 'react';
import { CircleXIcon, Clickable, Emoji, EmojiButton, EmojiIntention, type EmojiPickerGuild } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import type { OnboardingAnswer } from '@/features/server-settings/lib/onboarding';
import styles from './AnswerEmojiButton.module.css';

interface AnswerEmojiButtonProps {
  emoji: OnboardingAnswer['emoji'];
  onChange: (emoji: OnboardingAnswer['emoji']) => void;
  guildId: string;
  emojiGuilds?: EmojiPickerGuild[];
}

/** A small box that opens the emoji picker. Once there's an emoji, it can be removed from the corner. */
export const AnswerEmojiButton = ({ emoji, onChange, guildId, emojiGuilds }: AnswerEmojiButtonProps) => {
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={boxRef} className={styles.box}>
      <EmojiPopout
        targetRef={boxRef}
        position="bottom"
        pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
        guildId={guildId}
        guilds={emojiGuilds}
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
