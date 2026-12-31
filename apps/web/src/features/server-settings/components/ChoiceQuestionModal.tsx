import { useState } from 'react';
import { CirclePlusIcon, Clickable, Divider, Stack, Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal, UserError } from '@/features/modals';
import type { ChoiceField } from '@/features/guilds/lib/verificationForm';
import {
  MAX_CHOICES,
  MAX_QUESTION_LENGTH,
  MIN_CHOICES,
  createChoice,
  moveChoice,
  toSingleLine,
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
  const [choices, setChoices] = useState(() => (question?.choices ?? ['']).map((text) => createChoice(text)));
  const [addedId, setAddedId] = useState<string>();
  const [draggedId, setDraggedId] = useState<string>();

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

  const save = () => {
    const texts = choices.map(({ text }) => text.trim()).filter((text) => text !== '');

    if (texts.length < MIN_CHOICES) {
      throw new UserError('You need at least two or more choices.');
    }

    return onSave({ ...question, field_type: 'MULTIPLE_CHOICE', label: label.trim(), choices: texts, required: true });
  };

  return (
    <FormModal {...props} title="Multiple Choice" submitText="Save" canSubmit={label.trim() !== ''} onSubmit={save}>
      <TextInput
        aria-label="Question"
        autoFocus
        placeholder="Enter your question"
        maxLength={MAX_QUESTION_LENGTH}
        value={label}
        onChange={(value) => setLabel(toSingleLine(value))}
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

      {choices.length < MAX_CHOICES && (
        <Clickable className={styles.addButton} onClick={addChoice}>
          <CirclePlusIcon size="custom" width={17} height={17} color="currentColor" />

          <Text variant="body-md/normal" color="currentColor">
            Add an option
          </Text>
        </Clickable>
      )}
    </FormModal>
  );
};
