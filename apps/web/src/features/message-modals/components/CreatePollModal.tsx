import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Button,
  CalendarPlusIcon,
  Checkbox,
  Field,
  InlineNotice,
  Modal,
  PlusSmallIcon,
  Select,
  TextArea,
  type ModalRenderProps,
} from 'discord-mana';
import { useSubmit, useCloseGuard } from '@/features/modals';
import { usePollDraft } from '@/features/message-modals/hooks/usePollDraft';
import { sendPoll } from '@/features/message-modals/lib/actions';
import {
  getDurationLabel,
  isPollEmpty,
  MAX_ANSWERS,
  MAX_QUESTION_LENGTH,
  POLL_DURATIONS,
  toPollRequest,
  type PollDraft,
} from '@/features/message-modals/lib/pollDraft';
import { CREATE_POLL_KEY, pollModals } from '@/features/message-modals/lib/pollModals';
import { scheduleModals } from '@/features/message-modals/lib/scheduleModals';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { PollAnswerField } from './PollAnswerField';
import styles from './CreatePollModal.module.css';

interface CreatePollModalProps extends ModalRenderProps {
  channel: Channel;

  /** What to start with, like from a command. */
  initial?: Partial<PollDraft>;
}

export const CreatePollModal = ({ channel, initial, ...props }: CreatePollModalProps) => {
  const {
    draft,
    errors,
    update,
    setQuestion,
    setAnswerText,
    updateAnswer,
    addAnswer,
    removeAnswer,
    validate,
    canAddAnswer,
    canRemoveAnswer,
  } = usePollDraft(initial);

  const { question, answers, allowMultiselect, duration } = draft;
  const emojiPicker = useEmojiPicker(channel);
  const [scheduledFor, setScheduledFor] = useState<Date>();
  const [addedAnswerId, setAddedAnswerId] = useState<string>();

  const formRef = useRef<HTMLFormElement>(null);
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const postButtonRef = useRef<HTMLButtonElement>(null);
  const answerRefs = useRef(new Map<string, HTMLInputElement | null>());

  const { submit, isPending, error } = useSubmit(
    () => sendPoll(channel.id, toPollRequest(draft), scheduledFor),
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

  // The button that had the focus goes away in both, and then Discord goes on at the end.
  const addFromButton = () => {
    if (answers.length === MAX_ANSWERS - 1) {
      addAnswer();
      postButtonRef.current?.focus();
    } else {
      add();
    }
  };

  const remove = (id: string) => {
    removeAnswer(id);
    postButtonRef.current?.focus();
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
        title={intl.string(t.CREATE_POLL_HEADING)}
        actionBarInput={
          <Checkbox
            label={intl.string(t.CREATE_POLL_MULTIPLE_ANSWERS)}
            checked={allowMultiselect}
            onChange={(checked) => update({ allowMultiselect: checked })}
          />
        }
        actions={[
          {
            type: 'button',
            fullWidth: false,
            variant: scheduledFor ? 'active' : 'secondary',
            icon: CalendarPlusIcon,
            'aria-label': scheduledFor
              ? intl.formatToPlainString(t.SCHEDULED_MESSAGES_TIMESTAMP_SHORT, { timestamp: scheduledFor })
              : intl.string(t.SCHEDULED_MESSAGES_SCHEDULE_POLL),
            disabled: isPending,
            onClick: openSchedule,
          },
          {
            type: 'submit',
            variant: 'primary',
            text: intl.string(t.CREATE_POLL_POST),
            loading: isPending,
            autoFocus: false,
            buttonRef: postButtonRef,
          },
        ]}
      >
        <div className={styles.fields}>
          {error && <InlineNotice type="critical" role="alert" message={error} />}

          <TextArea
            autoFocus
            autosize
            showCharacterCount
            label={intl.string(t.CREATE_POLL_QUESTION_INPUT_LABEL)}
            placeholder={intl.string(t.CREATE_POLL_QUESTION_PLACEHOLDER)}
            rows={1}
            maxLength={MAX_QUESTION_LENGTH}
            inputRef={questionRef}
            value={question}
            error={errors.question}
            onChange={setQuestion}
          />

          <div className={styles.answers}>
            <Field label={intl.string(t.CREATE_POLL_ANSWERS_FIELDSET_LABEL)} role="group">
              {answers.map((answer, index) => (
                <PollAnswerField
                  key={answer.id}
                  answer={answer}
                  number={index + 1}
                  autoFocus={answer.id === addedAnswerId}
                  error={errors.answers[answer.id]}
                  canRemove={canRemoveAnswer}
                  emojiPicker={emojiPicker}
                  onTextChange={(text) => setAnswerText(answer.id, text)}
                  onEmojiChange={(emoji) => updateAnswer(answer.id, { emoji })}
                  onRemove={() => remove(answer.id)}
                  onNext={() => goToNextAnswer(index)}
                  inputRef={(input) => {
                    answerRefs.current.set(answer.id, input);
                  }}
                />
              ))}

              {canAddAnswer && (
                <div className={styles.add}>
                  <Button
                    variant="secondary"
                    icon={PlusSmallIcon}
                    text={intl.string(t.CREATE_POLL_ADD_ANSWER_BUTTON)}
                    onClick={addFromButton}
                  />
                </div>
              )}
            </Field>
          </div>

          <Select
            fullWidth
            label={intl.string(t.CREATE_POLL_DURATION_LABEL)}
            aria-label={intl.formatToPlainString(t.CREATE_POLL_DURATION_SELECTION_ARIA_LABEL, {
              duration: getDurationLabel(duration),
            })}
            selectionMode="single"
            options={POLL_DURATIONS.map((hours) => ({
              id: String(hours),
              value: hours,
              label: getDurationLabel(hours),
            }))}
            value={duration}
            onSelectionChange={(value) => update({ duration: value as number })}
          />
        </div>
      </Modal>
    </form>
  );
};
