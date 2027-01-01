import { HOUR } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { timeAgo } from '@/shared/lib/timeAgo';

/** When a device or a security key was last used. Discord only knows it roughly. */
export const formatLastUsed = (time: string) => {
  return Date.now() - Date.parse(time) < HOUR ? intl.string(t.AUTH_SESSIONS_ACTIVE_RECENTLY) : timeAgo(time);
};
