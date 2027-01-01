import { MinLength, MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** Why a username can't be used, or undefined when it looks fine. */
export const getUsernameProblem = (username: string) => {
  if (!/^[A-Za-z0-9_.]*$/.test(username)) {
    return intl.string(t.POMELO_EXISTING_FLOW_ERROR_INVALID);
  }

  if (username.includes('..')) {
    return intl.string(t.POMELO_EXISTING_FLOW_ERROR_DOT_DOT);
  }

  if (username.length < MinLength.Username || username.length > MaxLength.Username) {
    return intl.formatToPlainString(t.POMELO_EXISTING_FLOW_ERROR_LIMIT, {
      minNum: MinLength.Username,
      maxNum: MaxLength.Username,
    });
  }

  return undefined;
};
