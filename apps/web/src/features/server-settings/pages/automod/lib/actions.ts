import { AutoModerationActionType, type APIAutoModerationAction } from 'discord-api-types/v10';
import { DEFAULT_TIMEOUT } from '@/features/moderation/lib/timeoutDurations';

/** What an action has before it's set up. */
export const createAction = (type: AutoModerationActionType): APIAutoModerationAction => ({
  type,
  metadata: type === AutoModerationActionType.Timeout ? { duration_seconds: DEFAULT_TIMEOUT } : {},
});
