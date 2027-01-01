import type { RawMember } from '@core/gateway/normalize';
import type { MemberOrigin, MemberSearch } from '@core/types';

export interface MemberClientEvents {
  /** When the user was last here. Null when they're back. */
  IDLE_CHANGE: { idleSince: number | null };

  AFK_CHANGE: { isAfk: boolean };

  /** Members that came with an answer of the API. */
  MEMBERS_LOADED: { guildId: string; members: RawMember[] };

  /** How many people have each role, by its id. */
  ROLE_MEMBER_COUNTS_LOADED: { guildId: string; counts: Record<string, number> };

  /** How many people more or fewer have these roles, because of something the user did. */
  ROLE_MEMBERS_CHANGED: { guildId: string; changes: Record<string, number> };

  MEMBER_SEARCH_START: { guildId: string; search: MemberSearch };
  MEMBER_SEARCH_UPDATE: { guildId: string; changes: Partial<MemberSearch> };
  MEMBER_ORIGINS_LOADED: { guildId: string; origins: MemberOrigin[] };

  /** Nothing from the gateway says so. */
  MEMBER_TIMEOUT_END: { guildId: string; userId: string };
}
