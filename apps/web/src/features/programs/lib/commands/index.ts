import type { Command } from '@/features/programs/lib/types';
import { openInvite } from './openInvite';
import { setActivity } from './setActivity';
import { subscribe, unsubscribe } from './subscriptions';

/** What programs can ask for without the user's permission. */
export const COMMANDS: Record<string, Command> = {
  OPEN_INVITE: openInvite,
  SET_ACTIVITY: setActivity,
  SUBSCRIBE: subscribe,
  UNSUBSCRIBE: unsubscribe,
};
