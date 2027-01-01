import type { RawChannel, RawMember, RawPresence } from '@core/gateway/normalize';
import type { Message, ThreadMember } from '@core/types';

export interface ForumUnread {
  thread_id: string;

  /** It was deleted, or it isn't in this forum. */
  missing?: boolean;

  count?: number;
}

/** Someone in a thread. */
export interface ThreadPerson extends Omit<ThreadMember, 'member'> {
  member?: RawMember;
  presence?: RawPresence | null;
}

export interface ThreadEvents {
  /** Also when the user is added to one that existed before, which isn't `newly_created` then. */
  THREAD_CREATE: RawChannel & { newly_created?: boolean };

  THREAD_UPDATE: RawChannel;
  THREAD_DELETE: { id: string; guild_id: string; parent_id: string; type: number };

  /** All active threads of the server, or of some channels in it. */
  THREAD_LIST_SYNC: {
    guild_id: string;
    channel_ids?: string[];
    threads: RawChannel[];

    /** The user's own, for the threads that they're in. */
    members?: ThreadMember[];

    most_recent_messages?: (Message | null)[];
  };

  THREAD_MEMBER_UPDATE: ThreadMember & { guild_id: string };

  THREAD_MEMBERS_UPDATE: {
    id: string;
    guild_id: string;
    member_count: number;
    member_ids_preview?: string[];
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

  /** Without threads when the user can't read the forum. */
  FORUM_UNREADS: { guild_id: string; channel_id: string; threads?: ForumUnread[]; permission_denied?: boolean };
}
