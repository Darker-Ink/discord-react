import { APIError, InteractionError, type SendError } from '@discord/core';
import { intl, t } from '@discord/i18n';

const TOO_MANY_REQUESTS = 429;

/** What to show under a button or select menu of an app when using it failed. */
export const describeInteractionError = (error: unknown, applicationName?: string) => {
  if (error instanceof APIError && error.status === TOO_MANY_REQUESTS) {
    return intl.string(t.INTERACTION_RATE_LIMITED);
  }

  if (error instanceof InteractionError && error.isTimeout) {
    return applicationName
      ? intl.formatToPlainString(t.INTERACTION_FAIL_TIMEOUT, { applicationName })
      : intl.string(t.INTERACTION_FAIL_TIMEOUT_GENERIC);
  }

  return intl.string(t.APPLICATION_COMMAND_FAILED);
};

/** Why an app's command failed. */
export const describeCommandError = ({ cause, message }: SendError) => {
  if (cause instanceof InteractionError) {
    return intl.string(cause.isTimeout ? t.APPLICATION_COMMAND_TIMED_OUT : t.APPLICATION_COMMAND_FAILED);
  }

  return message ?? intl.string(t.APPLICATION_COMMAND_FAILED);
};
