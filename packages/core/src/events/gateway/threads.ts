import type { RawChannel } from '@core/gateway/normalize';
import type { ThreadMember } from '@core/types';

export interface ThreadEvents {
  THREAD_CREATE: RawChannel;
  THREAD_UPDATE: RawChannel;
  THREAD_LIST_SYNC: { guild_id: string; threads: RawChannel[] };
  THREAD_MEMBER_UPDATE: ThreadMember & { guild_id: string };
}
