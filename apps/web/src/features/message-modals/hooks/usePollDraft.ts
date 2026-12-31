import { useState } from 'react';
import {
  createAnswer,
  createPollDraft,
  findPollErrors,
  hasPollErrors,
  MAX_ANSWERS,
  type AnswerDraft,
  type PollDraft,
  type PollErrors,
} from '@/features/message-modals/lib/pollDraft';

const NO_ERRORS: PollErrors = { answers: {} };

export const usePollDraft = (initial?: Partial<PollDraft>) => {
  const [draft, setDraft] = useState(() => createPollDraft(initial));
  const [errors, setErrors] = useState(NO_ERRORS);

  const { answers } = draft;

  /** Changing the draft hides the errors until the next try. */
  const update = (changes: Partial<PollDraft>) => {
    setDraft((current) => ({ ...current, ...changes }));
    setErrors(NO_ERRORS);
  };

  const updateAnswer = (id: string, changes: Partial<AnswerDraft>) => {
    update({ answers: answers.map((answer) => (answer.id === id ? { ...answer, ...changes } : answer)) });
  };

  const addAnswer = () => {
    const answer = createAnswer();

    update({ answers: [...answers, answer] });

    return answer;
  };

  const removeAnswer = (id: string) => update({ answers: answers.filter((answer) => answer.id !== id) });

  /** Shows what's missing. Returns the errors, or null when the poll can be posted. */
  const validate = () => {
    const found = findPollErrors(draft);

    setErrors(found);

    return hasPollErrors(found) ? found : null;
  };

  return {
    draft,
    errors,
    update,
    updateAnswer,
    addAnswer,
    removeAnswer,
    validate,
    canAddAnswer: answers.length < MAX_ANSWERS,
    canRemoveAnswer: answers.length > 1,
  };
};
