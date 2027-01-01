import type { RawChannel, RawMember, RawPresence } from '@core/gateway/normalize';
import type { ThreadMember } from '@core/types';

/** Someone in a thread. */
export interface ThreadPerson extends Omit<ThreadMember, 'member'> {
  member?: RawMember;
  presence?: RawPresence | null;
}

export interface ThreadEvents {
  /** `newly_created` is false when the user was added to a thread that exists. */
  THREAD_CREATE: RawChannel & { newly_created?: boolean };

  THREAD_UPDATE: RawChannel;

  /** `members` is how the user follows the ones they joined. */
  THREAD_LIST_SYNC: { guild_id: string; threads: RawChannel[]; members?: ThreadMember[] };

  THREAD_MEMBER_UPDATE: ThreadMember & { guild_id: string };

  /** `member_count` stops at 50. */
  THREAD_MEMBERS_UPDATE: {
    id: string;
    guild_id: string;
    member_count: number;
    added_members?: ThreadPerson[];
    removed_member_ids?: string[];
  };

  /** Everyone in a thread whose list was asked for. */
  THREAD_MEMBER_LIST_UPDATE: {
    guild_id: string;
    thread_id: string;
    members: ThreadPerson[];
    presences?: RawPresence[];
  };
}
