import { APIError, isUnsolvedCaptcha } from '@discord-react/core';
import { UserError } from '@/features/modals';

const getAnswer = (error: APIError) => Object.values(error.fields)[0] ?? error.body.message;

/** For `useFormSubmit`. Shows what Discord says about a code, and nothing when it says nothing. */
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
