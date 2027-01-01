import { intl, t, type PlainMessage } from '@discord/i18n';
import type { EmojiPickerSelectedEmoji } from 'discord-mana';

export const MAX_ANSWERS = 10;
export const MAX_QUESTION_LENGTH = 300;
export const MAX_ANSWER_LENGTH = 55;

const DEFAULT_LAYOUT = 1;

/** In hours. */
export const POLL_DURATIONS = [1, 4, 8, 24, 72, 168, 336];

const DURATION_LABELS: Record<number, PlainMessage> = {
  72: t.CREATE_POLL_DURATION_OPTION_LABEL_3_DAYS,
  168: t.CREATE_POLL_DURATION_OPTION_LABEL_7_DAYS,
  336: t.CREATE_POLL_DURATION_OPTION_LABEL_14_DAYS,
};

export const getDurationLabel = (hours: number) => {
  const label = DURATION_LABELS[hours];

  return label
    ? intl.string(label)
    : intl.formatToPlainString(t.CREATE_POLL_DURATION_OPTION_LABEL_N_HOURS, { num: hours });
};

export interface AnswerDraft {
  id: string;
  text: string;
  emoji?: Pick<EmojiPickerSelectedEmoji, 'id' | 'name' | 'animated'>;
}

export interface PollDraft {
  question: string;
  answers: AnswerDraft[];
  allowMultiselect: boolean;

  /** In hours. */
  duration: number;
}

export const createAnswer = (): AnswerDraft => ({ id: crypto.randomUUID(), text: '' });

export const createPollDraft = (initial: Partial<PollDraft> = {}): PollDraft => ({
  question: '',
  answers: [createAnswer(), createAnswer()],
  allowMultiselect: false,
  duration: 24,
  ...initial,
});

const hasText = ({ text }: AnswerDraft) => text.trim() !== '';

export const isPollEmpty = ({ question, answers }: PollDraft) => question === '' && !answers.some(hasText);

export interface PollErrors {
  question?: string;

  /** By the answer's id. */
  answers: Record<string, string>;
}

export const findPollErrors = ({ question, answers }: PollDraft): PollErrors => {
  const errors: PollErrors = { answers: {} };

  if (question.trim() === '') {
    errors.question = intl.string(t.CREATE_POLL_QUESTION_REQUIRED);
  }

  if (!answers.some(hasText)) {
    errors.answers[answers[0].id] = intl.string(t.CREATE_POLL_MINIMUM_ANSWERS_REQUIRED);
  }

  for (const answer of answers) {
    if (answer.emoji && !hasText(answer)) {
      errors.answers[answer.id] = intl.string(t.CREATE_POLL_ANSWER_MUST_CONTAIN_TEXT);
    }
  }

  return errors;
};

export const hasPollErrors = ({ question, answers }: PollErrors) => {
  return question !== undefined || Object.keys(answers).length > 0;
};

const toPollMedia = ({ text, emoji }: AnswerDraft) => ({
  text: text.trim(),
  emoji: emoji && (emoji.id ? { id: emoji.id, name: '' } : { id: null, name: emoji.name }),
});

/** The poll the way the API wants it. Empty answers are left out. */
export const toPollRequest = ({ question, answers, allowMultiselect, duration }: PollDraft) => ({
  question: { text: question.trim() },
  answers: answers.filter(hasText).map((answer) => ({ poll_media: toPollMedia(answer) })),
  allow_multiselect: allowMultiselect,
  duration,
  layout_type: DEFAULT_LAYOUT,
});

export type PollRequest = ReturnType<typeof toPollRequest>;
