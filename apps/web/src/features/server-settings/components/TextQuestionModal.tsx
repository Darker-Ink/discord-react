import { useState } from 'react';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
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
    title: t.MEMBER_VERIFICATION_FORM_ITEM_PARAGRAPH,
    subtitle: t.GUILD_SETTINGS_MEMBER_VERIFICATION_PARAGRAPH_DESCRIPTION,
  },
  TEXT_INPUT: {
    title: t.MEMBER_VERIFICATION_FORM_ITEM_TEXT_INPUT,
    subtitle: t.GUILD_SETTINGS_MEMBER_VERIFICATION_TEXT_DESCRIPTION,
  },
};

/** A question people answer in their own words when they apply to join. */
export const TextQuestionModal = ({ type, question, onSave, ...props }: TextQuestionModalProps) => {
  const [label, setLabel] = useState(question?.label ?? '');

  return (
    <FormModal
      {...props}
      title={intl.string(TEXTS[type].title)}
      subtitle={intl.string(TEXTS[type].subtitle)}
      submitText={intl.string(t.SAVE)}
      canSubmit={label.trim() !== ''}
      onSubmit={() => onSave({ ...question, field_type: type, label: label.trim(), required: true })}
    >
      <TextInput
        autoFocus
        placeholder={intl.string(t.MEMBER_VERIFICATION_FIELD_QUESTION)}
        maxLength={MAX_QUESTION_LENGTH}
        value={label}
        onChange={(value) => setLabel(toSingleLine(value))}
      />
    </FormModal>
  );
};
