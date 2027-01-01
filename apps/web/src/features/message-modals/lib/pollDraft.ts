import type { EmojiPickerSelectedEmoji } from 'discord-mana';

export const MAX_ANSWERS = 10;
export const MAX_QUESTION_LENGTH = 300;
export const MAX_ANSWER_LENGTH = 55;

const DEFAULT_LAYOUT = 1;

/** In hours. */
export const POLL_DURATIONS = [
  { value: 1, label: '1 hour' },
  { value: 4, label: '4 hours' },
  { value: 8, label: '8 hours' },
  { value: 24, label: '24 hours' },
  { value: 72, label: '3 days' },
  { value: 168, label: '1 week' },
  { value: 336, label: '2 weeks' },
];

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

export const isPollEmpty = ({ question, answers }: PollDraft) => question.trim() === '' && !answers.some(hasText);

export interface PollErrors {
  question?: string;

  /** By the answer's id. */
  answers: Record<string, string>;
}

export const findPollErrors = ({ question, answers }: PollDraft): PollErrors => {
  const errors: PollErrors = { answers: {} };

  if (question.trim() === '') {
    errors.question = 'Oops, you forgot something. Please add a question.';
  }

  if (!answers.some(hasText)) {
    errors.answers[answers[0].id] = 'Oops, you forgot something. Please add at least one answer.';
  }

  for (const answer of answers) {
    if (answer.emoji && !hasText(answer)) {
      errors.answers[answer.id] = 'Don’t leave the answer field hanging! Please add some text.';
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
