import { MIN_FORM_CHOICES, MaxCount, MaxLength } from '@discord/core';
import { useState } from 'react';
import { CirclePlusIcon, Clickable, Divider, Stack, Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { FormModalFrame, UserError, useSubmit } from '@/features/modals';
import type { ChoiceField } from '@/features/guilds/lib/verificationForm';
import {
  createChoice,
  moveChoice,
  readQuestion,
  toSingleLine,
  type ChoiceDraft,
} from '@/features/server-settings/lib/formQuestions';
import styles from './ChoiceQuestionModal.module.css';
import { ChoiceRow } from './ChoiceRow';

interface ChoiceQuestionModalProps extends ModalRenderProps {
  /** The question to change. */
  question?: ChoiceField;

  onSave: (question: ChoiceField) => unknown;
}

/** A question with a list of answers to pick one from. */
export const ChoiceQuestionModal = ({ question, onSave, ...props }: ChoiceQuestionModalProps) => {
  const [label, setLabel] = useState(question?.label ?? '');
  const [choices, setAllChoices] = useState(() => (question?.choices ?? ['']).map((text) => createChoice(text)));
  const [addedId, setAddedId] = useState<string>();
  const [draggedId, setDraggedId] = useState<string>();

  const save = () => {
    const readLabel = readQuestion(label);
    const texts = choices.map(({ text }) => text.trim()).filter((text) => text !== '');

    if (texts.length < MIN_FORM_CHOICES) {
      throw new UserError(intl.string(t.MEMBER_VERIFICATION_CHOICES_REQUIRED_ERROR));
    }

    return onSave({ ...question, field_type: 'MULTIPLE_CHOICE', label: readLabel, choices: texts, required: true });
  };

  const { clearError, ...form } = useSubmit(save, props.onClose);

  const setChoices = (next: ChoiceDraft[]) => {
    setAllChoices(next);
    clearError();
  };

  const addChoice = () => {
    const choice = createChoice();

    setAddedId(choice.id);
    setChoices([...choices, choice]);
  };

  const removeChoice = (index: number) => {
    setChoices(choices.length > 1 ? choices.toSpliced(index, 1) : [createChoice()]);
  };

  const move = (from: number, to: number) => {
    if (from >= 0 && from !== to && to >= 0 && to < choices.length) {
      setChoices(moveChoice(choices, from, to));
    }
  };

  return (
    <FormModalFrame
      {...props}
      form={form}
      title={intl.string(t.MEMBER_VERIFICATION_FORM_ITEM_MULTIPLE_CHOICE)}
      submitText={intl.string(t.SAVE)}
      showsErrorAsText
    >
      <TextInput
        autoFocus
        placeholder={intl.string(t.MEMBER_VERIFICATION_FIELD_QUESTION)}
        maxLength={MaxLength.FormQuestion}
        value={label}
        onChange={(value) => {
          setLabel(toSingleLine(value));
          clearError();
        }}
      />

      <Divider className={styles.divider} />

      <Stack gap={12}>
        {choices.map(({ id, text }, index) => (
          <ChoiceRow
            key={id}
            text={text}
            number={index + 1}
            autoFocus={id === addedId}
            isDragging={id === draggedId}
            onChange={(next) => setChoices(choices.with(index, { id, text: next }))}
            onRemove={() => removeChoice(index)}
            onMove={(direction) => move(index, index + direction)}
            onDragStart={() => setDraggedId(id)}
            onDragEnter={() =>
              move(
                choices.findIndex((choice) => choice.id === draggedId),
                index,
              )
            }
            onDragEnd={() => setDraggedId(undefined)}
          />
        ))}
      </Stack>

      {choices.length < MaxCount.FormChoices && (
        <Clickable className={styles.addButton} onClick={addChoice}>
          <CirclePlusIcon size="custom" width={17} height={17} color="currentColor" />

          <Text variant="body-md/normal" color="currentColor">
            {intl.string(t.MEMBER_VERIFICATION_MULTIPLE_CHOICE_ADD)}
          </Text>
        </Clickable>
      )}
    </FormModalFrame>
  );
};
