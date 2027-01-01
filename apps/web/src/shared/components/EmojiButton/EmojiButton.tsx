import { intl, t } from '@discord-react/intl';
import { useRef } from 'react';
import {
  Clickable,
  Emoji,
  EmojiButton as EmojiFaceButton,
  type EmojiPickerSelectedEmoji,
  type PopoutProps,
} from 'discord-mana';
import { EmojiPopout, type EmojiPickerOptions } from './EmojiPopout';
import styles from './EmojiButton.module.css';

export interface EmojiButtonProps extends EmojiPickerOptions, Pick<PopoutProps, 'position' | 'align'> {
  /** Without one it shows a grey face that lights up on hover. */
  emoji?: Pick<EmojiPickerSelectedEmoji, 'id' | 'name'> & { animated?: boolean };

  onSelect: (emoji: EmojiPickerSelectedEmoji) => void;
  className?: string;
  'aria-label'?: string;
}

/** Shows the chosen emoji and opens the emoji picker. */
export const EmojiButton = ({
  emoji,
  className,
  position = 'bottom',
  align = 'right',
  'aria-label': label = intl.string(t.CHAT_INPUT_BUTTON_INSERT_EMOJI),
  ...props
}: EmojiButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <EmojiPopout {...props} targetRef={ref} position={position} align={align}>
      {({ onClick, 'aria-controls': controls }, { isShown }) => (
        <div ref={ref} className={className}>
          {emoji ? (
            <Clickable
              className={styles.chosen}
              onClick={onClick}
              aria-label={label}
              aria-expanded={isShown}
              aria-controls={controls}
            >
              <Emoji
                className={styles.emoji}
                emojiId={emoji.id}
                emojiName={emoji.name}
                animated={emoji.animated}
                alt=""
              />
            </Clickable>
          ) : (
            <EmojiFaceButton
              active={isShown}
              onClick={onClick}
              aria-label={label}
              aria-controls={controls}
              focusProps={{}}
            />
          )}
        </div>
      )}
    </EmojiPopout>
  );
};
