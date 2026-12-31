import type { KeyboardEvent, Ref } from 'react';
import { TextInput, TrashIcon } from 'discord-mana';
import { MAX_ANSWER_LENGTH, type AnswerDraft } from '@/features/message-modals/lib/pollDraft';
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
  onChange: (changes: Partial<AnswerDraft>) => void;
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
  onChange,
  onRemove,
  onNext,
  inputRef,
}: PollAnswerFieldProps) => {
  const handleKeyDown = (event: KeyboardEvent) => {
    // With Ctrl or Command it posts the poll instead.
    if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      onNext();
    }
  };

  return (
    <TextInput
      aria-label={`Answer ${number}`}
      placeholder="Type your answer"
      autoFocus={autoFocus}
      value={answer.text}
      maxLength={MAX_ANSWER_LENGTH}
      error={error}
      inputRef={inputRef}
      onChange={(text) => onChange({ text })}
      onKeyDown={handleKeyDown}
      leading={{
        button: (
          <PollEmojiButton
            emoji={answer.emoji}
            answerNumber={number}
            picker={emojiPicker}
            onSelect={(emoji) => onChange({ emoji })}
            onRemove={() => onChange({ emoji: undefined })}
          />
        ),
      }}
      trailing={canRemove ? { icon: TrashIcon, 'aria-label': `Remove answer ${number}`, onClick: onRemove } : undefined}
    />
  );
};
