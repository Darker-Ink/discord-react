import { useRef, useState } from 'react';
import {
  Clickable,
  Emoji,
  EmojiPicker,
  Menu,
  MenuGroup,
  MenuItem,
  PencilIcon,
  Popout,
  ReactionIcon,
  type EmojiPickerSelectedEmoji,
} from 'discord-mana';
import type { EmojiPickerOptions } from '@/shared/components/EmojiButton';
import type { AnswerDraft } from '@/features/message-modals/lib/pollDraft';
import styles from './PollEmojiButton.module.css';

interface PollEmojiButtonProps {
  emoji: AnswerDraft['emoji'];
  answerNumber: number;
  picker?: EmojiPickerOptions;
  onSelect: (emoji: EmojiPickerSelectedEmoji) => void;
  onRemove: () => void;
}

/** Picks an answer's emoji. Once there's one, it asks whether to replace or remove it. */
export const PollEmojiButton = ({ emoji, answerNumber, picker, onSelect, onRemove }: PollEmojiButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isPicking, setIsPicking] = useState(false);

  const togglePicker = () => setIsPicking((current) => !current);

  return (
    <Popout
      targetElementRef={ref}
      shouldShow={isPicking}
      onRequestClose={() => setIsPicking(false)}
      position="bottom"
      align="left"
      spacing={8}
      animation={Popout.Animation.NONE}
      renderPopout={() => (
        <EmojiPicker
          {...picker}
          closePopout={() => setIsPicking(false)}
          onSelectEmoji={({ emoji: selected, willClose }) => {
            onSelect(selected);

            if (willClose) {
              setIsPicking(false);
            }
          }}
        />
      )}
    >
      {() => (
        <Popout
          targetElementRef={ref}
          position="bottom"
          align="left"
          animation={Popout.Animation.NONE}
          renderPopout={({ closePopout }) => (
            <Menu navId="poll-emoji" aria-label="Update emoji" onClose={closePopout} onSelect={closePopout}>
              <MenuGroup>
                <MenuItem id="replace" label="Replace Emoji" action={togglePicker} />
                <MenuItem id="remove" label="Remove Emoji" color="danger" action={onRemove} />
              </MenuGroup>
            </Menu>
          )}
        >
          {({ onClick: openMenu }, { isShown }) => (
            <Clickable
              ref={ref}
              className={styles.button}
              aria-expanded={isPicking || isShown}
              aria-label={
                emoji ? `Update emoji, ${emoji.name}, answer ${answerNumber}` : `Add emoji, answer ${answerNumber}`
              }
              onClick={emoji && !isPicking ? openMenu : togglePicker}
            >
              {emoji ? (
                <>
                  <Emoji className={styles.emoji} emojiId={emoji.id} emojiName={emoji.name} animated={emoji.animated} />
                  <PencilIcon className={styles.editIcon} size="xs" color="currentColor" />
                </>
              ) : (
                <ReactionIcon size="sm" color="currentColor" />
              )}
            </Clickable>
          )}
        </Popout>
      )}
    </Popout>
  );
};
