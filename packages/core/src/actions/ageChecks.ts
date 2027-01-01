import { ME, Routes, SECOND, SuspendedAgeResult } from '@core/constants';
import { wait } from '@core/lib';
import type { AgeCheck, AgeCheckOption, AgeCheckOptions, AgeReview } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

const MAX_RESULT_ATTEMPTS = 5;
const RESULT_DELAY = 15 * SECOND;

/**
 * Checks of how old the user is, done by other companies. When one is done, `USER_UPDATE` changes the user's
 * `age_verification_status`, and Discord writes them a message about it.
 *
 * Accounts that are suspended for being too young can't log in, so those requests take the `suspended_user_token` of the
 * failed login.
 */
export const createAgeCheckActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const { suspended } = Routes.ageCheck;

  const createOptionsLoader = (request: (suspendedToken: string) => Promise<AgeCheckOptions>) => {
    return createLoader<AgeCheckOptions>(context, {
      get: () => stores.ageChecks.getState().options,
      set: (_key, options) => dispatcher.dispatch('AGE_CHECK_OPTIONS_CHANGE', { options }),
      request,
    });
  };

  const loadOptions = createOptionsLoader(() => rest.get(Routes.ageCheck.methods));

  const loadSuspendedOptions = createOptionsLoader((token) => {
    return rest.post(suspended.methods, { body: { token }, withoutToken: true });
  });

  const getSuspendedResult = async (token: string, startedAt: Date, attempt = 1): Promise<number> => {
    const { status } = await rest.post<{ status: number }>(suspended.result, {
      body: { token, requested_at: Math.floor(startedAt.getTime() / SECOND) },
      withoutToken: true,
    });

    if (status !== SuspendedAgeResult.Pending || attempt === MAX_RESULT_ATTEMPTS) {
      return status;
    }

    await wait(RESULT_DELAY);

    return getSuspendedResult(token, startedAt, attempt + 1);
  };

  return {
    /** The ways the user can choose from, into `stores.ageChecks`. */
    loadOptions: (suspendedToken?: string, options?: { force?: boolean }) => {
      return suspendedToken ? loadSuspendedOptions(suspendedToken, options) : loadOptions(ME, options);
    },

    /**
     * Starts one. When it fails with `ErrorCode.AgeCheckMethodUnavailable`, load the options again: that one doesn't
     * work anymore.
     */
    start: ({ method, vendor }: Pick<AgeCheckOption, 'method' | 'vendor'>, suspendedToken?: string) => {
      dispatcher.dispatch('AGE_CHECK_STARTED');

      return rest.post<AgeCheck>(suspendedToken ? suspended.start : Routes.ageCheck.start, {
        body: { token: suspendedToken, method, vendor },
        withoutToken: suspendedToken !== undefined,
        throwsRateLimits: true,
      });
    },

    /**
     * Waits for what came out of the check of a suspended account, one of `SuspendedAgeResult`. It's still pending when
     * it takes longer than a minute. `startedAt` is when the user opened the options.
     */
    getSuspendedResult: (suspendedToken: string, startedAt: Date) => getSuspendedResult(suspendedToken, startedAt),

    /** Asks for a person to look at the age of a suspended account. */
    requestReview: (suspendedToken: string) => {
      return rest.post<AgeReview>(suspended.manualReview, {
        body: { token: suspendedToken },
        withoutToken: true,
        throwsRateLimits: true,
      });
    },
  };
};
