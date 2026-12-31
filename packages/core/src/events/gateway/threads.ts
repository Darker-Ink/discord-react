import type { RawChannel } from '@core/gateway/normalize';
import type { ThreadMember } from '@core/types';

export interface ThreadEvents {
  THREAD_CREATE: RawChannel;
  THREAD_UPDATE: RawChannel;

  /** `members` is how the user follows the ones they joined. */
  THREAD_LIST_SYNC: { guild_id: string; threads: RawChannel[]; members?: ThreadMember[] };

  THREAD_MEMBER_UPDATE: ThreadMember & { guild_id: string };
}
