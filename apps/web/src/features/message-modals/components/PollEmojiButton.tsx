import { useRef, type RefObject } from 'react';
import clsx from 'clsx';
import {
  Clickable,
  Emoji,
  EmojiIntention,
  EmojiPicker,
  Menu,
  MenuGroup,
  MenuItem,
  PencilIcon,
  Popout,
  ReactionIcon,
  convertSurrogateToName,
  type EmojiPickerSelectedEmoji,
} from 'discord-mana';
import type { EmojiPickerOptions } from '@/shared/components/EmojiButton';
import type { AnswerDraft } from '@/features/message-modals/lib/pollDraft';
import styles from './PollEmojiButton.module.css';

interface PollEmojiButtonProps {
  emoji: AnswerDraft['emoji'];
  answerNumber: number;
  picker?: EmojiPickerOptions;

  /** The picker opens under this. */
  rowRef: RefObject<HTMLElement | null>;

  isPicking: boolean;
  onPickingChange: (isPicking: boolean) => void;
  onSelect: (emoji: EmojiPickerSelectedEmoji) => void;
  onRemove: () => void;
}

/** Picks an answer's emoji. Once there's one, it asks whether to replace or remove it. */
export const PollEmojiButton = ({
  emoji,
  answerNumber,
  picker,
  rowRef,
  isPicking,
  onPickingChange,
  onSelect,
  onRemove,
}: PollEmojiButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const togglePicker = () => onPickingChange(!isPicking);
  const closePicker = () => onPickingChange(false);

  return (
    <Popout
      targetElementRef={rowRef}
      shouldShow={isPicking}
      onRequestClose={closePicker}
      position="bottom"
      spacing={2}
      animation={Popout.Animation.NONE}
      renderPopout={() => (
        <EmojiPicker
          {...picker}
          pickerIntention={EmojiIntention.POLLS}
          closePopout={closePicker}
          onSelectEmoji={({ emoji: selected, willClose }) => {
            onSelect(selected);

            if (willClose) {
              closePicker();
            }
          }}
        />
      )}
    >
      {() => (
        <Popout
          targetElementRef={ref}
          position="bottom"
          animation={Popout.Animation.NONE}
          renderPopout={({ closePopout }) => (
            <div className={styles.menu}>
              <Menu navId="poll-emoji" aria-label="Update emoji" onClose={closePopout} onSelect={closePopout}>
                <MenuGroup>
                  <MenuItem id="replace" label="Replace Emoji" action={togglePicker} />
                  <MenuItem id="remove" label="Remove Emoji" color="danger" action={onRemove} />
                </MenuGroup>
              </Menu>
            </div>
          )}
        >
          {({ onClick: openMenu }, { isShown }) => (
            <Clickable
              ref={ref}
              className={clsx(styles.button, { [styles.filled]: emoji })}
              aria-expanded={isPicking || isShown}
              aria-label={
                emoji
                  ? `Update emoji, ${convertSurrogateToName(emoji.name, false, emoji.name)}, answer ${answerNumber}`
                  : `Add emoji, answer ${answerNumber}`
              }
              onClick={emoji && !isPicking ? openMenu : togglePicker}
            >
              {emoji ? (
                <>
                  <Emoji className={styles.emoji} emojiId={emoji.id} emojiName={emoji.name} animated={emoji.animated} />
                  <PencilIcon className={styles.editIcon} size="md" color="currentColor" />
                </>
              ) : (
                <ReactionIcon className={styles.icon} size="sm" color="currentColor" />
              )}
            </Clickable>
          )}
        </Popout>
      )}
    </Popout>
  );
};
