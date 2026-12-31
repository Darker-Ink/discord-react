import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Button,
  CalendarPlusIcon,
  Checkbox,
  Field,
  Modal,
  PlusSmallIcon,
  Select,
  Stack,
  TextArea,
  type ModalRenderProps,
} from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { useCloseGuard } from '@/features/message-modals/hooks/useCloseGuard';
import { usePollDraft } from '@/features/message-modals/hooks/usePollDraft';
import { sendPoll } from '@/features/message-modals/lib/actions';
import {
  isPollEmpty,
  MAX_QUESTION_LENGTH,
  POLL_DURATIONS,
  toPollRequest,
  type PollDraft,
} from '@/features/message-modals/lib/pollDraft';
import { CREATE_POLL_KEY, pollModals } from '@/features/message-modals/lib/pollModals';
import { formatSchedule } from '@/features/message-modals/lib/schedule';
import { scheduleModals } from '@/features/message-modals/lib/scheduleModals';
import type { EmojiPickerOptions } from '@/shared/components/EmojiButton';
import { PollAnswerField } from './PollAnswerField';
import styles from './CreatePollModal.module.css';

interface CreatePollModalProps extends ModalRenderProps {
  channelId: string;

  /** What to start with, like from a command. */
  initial?: Partial<PollDraft>;

  emojiPicker?: EmojiPickerOptions;
}

export const CreatePollModal = ({ channelId, initial, emojiPicker, ...props }: CreatePollModalProps) => {
  const { draft, errors, update, updateAnswer, addAnswer, removeAnswer, validate, canAddAnswer, canRemoveAnswer } =
    usePollDraft(initial);

  const { question, answers, allowMultiselect, duration } = draft;
  const [scheduledFor, setScheduledFor] = useState<Date>();
  const [addedAnswerId, setAddedAnswerId] = useState<string>();

  const formRef = useRef<HTMLFormElement>(null);
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const answerRefs = useRef(new Map<string, HTMLInputElement | null>());

  const { submit, isPending, error } = useSubmit(
    () => sendPoll(channelId, toPollRequest(draft), scheduledFor),
    props.onClose,
  );

  const requestClose = async () => {
    if (isPollEmpty(draft)) {
      await props.onClose();
    } else {
      await pollModals.discardPoll.open({ onDiscard: props.onClose });
    }
  };

  useCloseGuard(CREATE_POLL_KEY, () => void requestClose());

  const post = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();

    const found = validate();

    if (!found) {
      void submit();
    } else if (found.question) {
      questionRef.current?.focus();
    } else {
      answerRefs.current.get(answers.find(({ id }) => found.answers[id])?.id ?? '')?.focus();
    }
  };

  const goToAnswer = (index: number) => answerRefs.current.get(answers[index]?.id ?? '')?.focus();

  const add = () => setAddedAnswerId(addAnswer().id);

  const goToNextAnswer = (index: number) => {
    if (index < answers.length - 1) {
      goToAnswer(index + 1);
    } else if (canAddAnswer) {
      add();
    }
  };

  const remove = (index: number) => {
    removeAnswer(answers[index].id);
    goToAnswer(index === 0 ? 1 : index - 1);
  };

  const postOnShortcut = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const openSchedule = () => {
    void scheduleModals.scheduleMessage.open({
      value: scheduledFor,
      onSchedule: setScheduledFor,
      onClear: scheduledFor && (() => setScheduledFor(undefined)),
    });
  };

  return (
    <form ref={formRef} onSubmit={post} onKeyDown={postOnShortcut}>
      <Modal
        {...props}
        onClose={() => void requestClose()}
        title="Create a Poll"
        notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
        actionBarInput={
          <Checkbox
            label="Allow Multiple Answers"
            checked={allowMultiselect}
            onChange={(checked) => update({ allowMultiselect: checked })}
          />
        }
        actions={[
          {
            type: 'button',
            variant: scheduledFor ? 'active' : 'secondary',
            icon: CalendarPlusIcon,
            'aria-label': scheduledFor ? `Scheduling for ${formatSchedule(scheduledFor)}` : 'Schedule Poll',
            disabled: isPending,
            onClick: openSchedule,
          },
          { type: 'submit', variant: 'primary', text: 'Post', loading: isPending, autoFocus: false },
        ]}
      >
        <Stack gap={24}>
          <TextArea
            autoFocus
            autosize
            showCharacterCount
            label="Question"
            placeholder="What question do you want to ask?"
            rows={1}
            maxLength={MAX_QUESTION_LENGTH}
            inputRef={questionRef}
            value={question}
            error={errors.question}
            onChange={(value) => update({ question: value })}
          />

          <Field label="Answers" role="group">
            <div className={styles.answers}>
              {answers.map((answer, index) => (
                <PollAnswerField
                  key={answer.id}
                  answer={answer}
                  number={index + 1}
                  autoFocus={answer.id === addedAnswerId}
                  error={errors.answers[answer.id]}
                  canRemove={canRemoveAnswer}
                  emojiPicker={emojiPicker}
                  onChange={(changes) => updateAnswer(answer.id, changes)}
                  onRemove={() => remove(index)}
                  onNext={() => goToNextAnswer(index)}
                  inputRef={(input) => {
                    answerRefs.current.set(answer.id, input);
                  }}
                />
              ))}

              {canAddAnswer && (
                <div className={styles.add}>
                  <Button variant="secondary" icon={PlusSmallIcon} text="Add another answer" onClick={add} />
                </div>
              )}
            </div>
          </Field>

          <Select
            fullWidth
            label="Duration"
            selectionMode="single"
            options={POLL_DURATIONS.map((option) => ({ id: String(option.value), ...option }))}
            value={duration}
            onSelectionChange={(value) => update({ duration: value as number })}
          />
        </Stack>
      </Modal>
    </form>
  );
};
