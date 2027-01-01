import { intl, t } from '@discord-react/intl';
import { UserError } from '@/features/modals';
import type { ChoiceField, TextField } from '@/features/guilds/lib/verificationForm';

export type FormQuestion = TextField | ChoiceField;

export const MAX_QUESTION_LENGTH = 300;
export const MAX_CHOICE_LENGTH = 150;
export const MAX_CHOICES = 8;
export const MIN_CHOICES = 2;

/** Pasted text can have more than one line. */
export const toSingleLine = (text: string) => text.replaceAll(/\r\n|\n|\r/g, ' ');

/** The text without spaces around it. Questions can't be empty. */
export const readQuestion = (text: string) => {
  const question = text.trim();

  if (!question) {
    throw new UserError(intl.string(t.MEMBER_VERIFICATION_FIELD_QUESTION_REQUIRED_ERROR));
  }

  return question;
};

/** A choice in the editor. The id keeps track of it while it moves. */
export interface ChoiceDraft {
  id: string;
  text: string;
}

export const createChoice = (text = ''): ChoiceDraft => ({ id: crypto.randomUUID(), text });

export const moveChoice = (choices: ChoiceDraft[], from: number, to: number) => {
  const moved = choices.toSpliced(from, 1);

  return moved.toSpliced(to, 0, choices[from]);
};
