import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { TextInput, TrashIcon } from 'discord-mana';
import { type AnswerDraft } from '@/features/message-modals/lib/pollDraft';
import type { EmojiPickerOptions } from '@/shared/components/EmojiButton';
import { PollEmojiButton } from './PollEmojiButton';

interface PollAnswerFieldProps {
  answer: AnswerDraft;

  /** Counted from 1. */
  number: number;

  error?: string;
  autoFocus: boolean;
  canRemove: boolean;
  emojiPicker?: EmojiPickerOptions;
  onTextChange: (text: string) => void;
  onEmojiChange: (emoji: AnswerDraft['emoji']) => void;
  onRemove: () => void;

  /** Enter was pressed. */
  onNext: () => void;

  inputRef: Ref<HTMLInputElement>;
}

export const PollAnswerField = ({
  answer,
  number,
  error,
  autoFocus,
  canRemove,
  emojiPicker,
  onTextChange,
  onEmojiChange,
  onRemove,
  onNext,
  inputRef,
}: PollAnswerFieldProps) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isPicking, setIsPicking] = useState(false);

  const handleKeyDown = (event: KeyboardEvent) => {
    const hasModifier = event.ctrlKey || event.metaKey;

    // With Ctrl or Command it posts the poll instead.
    if (event.key === 'Enter' && !hasModifier) {
      event.preventDefault();
      onNext();
    }

    if (event.key.toLowerCase() === 'e' && hasModifier) {
      event.preventDefault();
      event.stopPropagation();
      setIsPicking((current) => !current);
    }
  };

  return (
    <div ref={rowRef}>
      <TextInput
        aria-label={intl.formatToPlainString(t.CREATE_POLL_ANSWER_INPUT_LABEL, { answerNumber: number })}
        placeholder={intl.string(t.CREATE_POLL_ANSWER_PLACEHOLDER)}
        autoFocus={autoFocus}
        value={answer.text}
        maxLength={MaxLength.PollAnswer}
        error={error}
        inputRef={inputRef}
        onChange={onTextChange}
        onKeyDown={handleKeyDown}
        leading={{
          button: (
            <PollEmojiButton
              emoji={answer.emoji}
              answerNumber={number}
              picker={emojiPicker}
              rowRef={rowRef}
              isPicking={isPicking}
              onPickingChange={setIsPicking}
              onSelect={onEmojiChange}
              onRemove={() => onEmojiChange(undefined)}
            />
          ),
        }}
        trailing={
          canRemove
            ? {
                icon: TrashIcon,
                'aria-label': intl.formatToPlainString(t.CREATE_POLL_REMOVE_ANSWER_A11Y, { answerNumber: number }),
                onClick: onRemove,
              }
            : undefined
        }
      />
    </div>
  );
};
