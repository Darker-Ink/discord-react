import { APIError, isUnsolvedCaptcha } from '@discord-react/core';
import { UserError } from './errorMessage';

const getAnswer = (error: APIError) => Object.values(error.fields)[0] ?? error.body.message;

/**
 * For `useSubmit` and `useFormSubmit`. Shows what Discord says about it, and nothing when there was no answer, like
 * Discord's own client does for codes.
 */
export const showAnswer = <Args extends unknown[]>(action: (...args: Args) => Promise<unknown>) => {
  return async (...args: Args) => {
    try {
      await action(...args);
    } catch (error) {
      const answer = error instanceof APIError && !isUnsolvedCaptcha(error) && getAnswer(error);

      if (answer) {
        throw new UserError(answer);
      }
    }
  };
};
