import { intl, t } from '@discord/i18n';

/** Who's typing, by their names. */
export const renderTypingText = ([a, b, c, ...others]: string[]) => {
  if (others.length > 0) {
    return intl.format(t.SEVERAL_USERS_TYPING_STRONG, {});
  }

  if (c) {
    return intl.format(t.THREE_USERS_TYPING, { a, b, c });
  }

  return b ? intl.format(t.TWO_USERS_TYPING, { a, b }) : intl.format(t.ONE_USER_TYPING, { a });
};
