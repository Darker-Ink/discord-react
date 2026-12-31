import type { RawMember } from '@core/gateway/normalize';
import type { MemberListGroup, Presence } from '@core/types';

/** A row of a member list. Headers have no member. */
export interface MemberListItem {
  member?: RawMember & { presence?: Presence };
}

/** Ranges have the first and last row. */
export type MemberListOperation =
  | { op: 'SYNC'; range: [number, number]; items: MemberListItem[] }
  | { op: 'INVALIDATE'; range: [number, number] }
  | { op: 'INSERT' | 'UPDATE'; index: number; item: MemberListItem }
  | { op: 'DELETE'; index: number };

export interface MemberEvents {
  GUILD_MEMBERS_CHUNK: {
    guild_id: string;
    members: RawMember[];
    presences?: Presence[];

    /** Asked for by id, but not in the server. */
    not_found?: string[];

    nonce?: string;
  };

  GUILD_MEMBER_LIST_UPDATE: {
    guild_id: string;
    id: string;
    groups: MemberListGroup[];
    ops: MemberListOperation[];
    member_count?: number;
    online_count?: number;
  };
}
