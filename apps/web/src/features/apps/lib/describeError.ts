import { APIError, ErrorCode, isInvalidToken } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getRequestedScopes, isScope } from './scopes';
import { hasClosedPermissions } from './permissions';

/** What's wrong with the link itself. Discord isn't asked then. */
export const describeBadRequest = (scopes: string[], permissions: bigint) => {
  if (scopes.length === 0) {
    return intl.string(t.OAUTH2_ERROR_NO_SCOPES);
  }

  const unknownScope = getRequestedScopes(scopes).find((scope) => !isScope(scope));

  if (unknownScope) {
    return intl.formatToPlainString(t.OAUTH2_ERROR_INVALID_SCOPE, { scope: unknownScope });
  }

  return hasClosedPermissions(permissions) ? intl.string(t.OAUTH2_ERROR_INVALID_PERMISSIONS) : null;
};

/** Why an app can't be shown. Null without a connection, and when the user gets logged out. */
export const describeLoadError = (error: unknown) => {
  if (!(error instanceof APIError) || isInvalidToken(error)) {
    return null;
  }

  const [field] = Object.entries(error.fields);

  return field ? field.join(': ') : (error.serverMessage ?? intl.string(t.OAUTH2_UNKNOWN_ERROR));
};

/** What's wrong with the user's choices, by scope. Null when it's about something else. */
export const getScopeErrors = (error: unknown) => {
  return error instanceof APIError && (error.code === ErrorCode.InvalidFormBody || !error.serverMessage)
    ? error.fields
    : null;
};
