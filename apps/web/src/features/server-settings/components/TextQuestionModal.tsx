import { useState } from 'react';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import type { TextField } from '@/features/guilds/lib/verificationForm';
import { MAX_QUESTION_LENGTH, toSingleLine } from '@/features/server-settings/lib/formQuestions';

interface TextQuestionModalProps extends ModalRenderProps {
  type: TextField['field_type'];

  /** The question to change. */
  question?: TextField;

  onSave: (question: TextField) => unknown;
}

const TEXTS = {
  PARAGRAPH: {
    title: 'Paragraph',
    subtitle: 'A free-form response with a 1,000 character limit. Let them go wild.',
  },
  TEXT_INPUT: { title: 'Short Answer', subtitle: 'A free-form response with a 150 character limit.' },
};

/** A question people answer in their own words when they apply to join. */
export const TextQuestionModal = ({ type, question, onSave, ...props }: TextQuestionModalProps) => {
  const [label, setLabel] = useState(question?.label ?? '');

  return (
    <FormModal
      {...props}
      {...TEXTS[type]}
      submitText="Save"
      canSubmit={label.trim() !== ''}
      onSubmit={() => onSave({ ...question, field_type: type, label: label.trim(), required: true })}
    >
      <TextInput
        aria-label="Question"
        autoFocus
        placeholder="Enter your question"
        maxLength={MAX_QUESTION_LENGTH}
        value={label}
        onChange={(value) => setLabel(toSingleLine(value))}
      />
    </FormModal>
  );
};
