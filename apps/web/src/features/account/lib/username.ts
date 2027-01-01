import { intl, t } from '@discord-react/intl';

const MIN_LENGTH = 2;

export const MAX_USERNAME_LENGTH = 32;

/** Why a username can't be used, or undefined when it looks fine. */
export const getUsernameProblem = (username: string) => {
  if (!/^[A-Za-z0-9_.]*$/.test(username)) {
    return intl.string(t.POMELO_EXISTING_FLOW_ERROR_INVALID);
  }

  if (username.includes('..')) {
    return intl.string(t.POMELO_EXISTING_FLOW_ERROR_DOT_DOT);
  }

  if (username.length < MIN_LENGTH || username.length > MAX_USERNAME_LENGTH) {
    return intl.formatToPlainString(t.POMELO_EXISTING_FLOW_ERROR_LIMIT, {
      minNum: MIN_LENGTH,
      maxNum: MAX_USERNAME_LENGTH,
    });
  }

  return undefined;
};
