import { ErrorCode } from '@discord/core';
import { intl, t } from '@discord/i18n';

const TEXTS = {
  [ErrorCode.UnknownChannel]: t.SET_VANITY_URL_ERROR_MESSAGE_UNKNOWN_CHANNEL,
  [ErrorCode.MissingPermissions]: t.SET_VANITY_URL_ERROR_MESSAGE_INVALID_PERMISSIONS,
  [ErrorCode.MissingAccess]: t.SET_VANITY_URL_ERROR_MESSAGE_INVALID_ACCESS,
  [ErrorCode.VanityUrlNeededForServerPage]: t.SET_VANITY_URL_ERROR_MESSAGE_REQUIRED_FOR_PUBLISHED_GUILDS,
  [ErrorCode.VanityUrlForEmployeesOnly]: t.VANITY_URL_EMPLOYEE_ONLY_GUILD_DISABLED,
  [ErrorCode.VanityUrlRequirementsNotMet]: t.SET_VANITY_URL_ERROR_MESSAGE_REQUIREMENTS_NOT_MET,
};

/** Why the link wasn't saved. `error` is what was thrown, or what came with the link. */
export const getVanityUrlError = (error: unknown) => {
  if (!error) {
    return undefined;
  }

  const code = typeof error === 'object' && 'code' in error ? Number(error.code) : 0;

  return intl.string(code in TEXTS ? TEXTS[code as keyof typeof TEXTS] : t.CHANGE_VANITY_URL_ERROR);
};
