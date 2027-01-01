import type { RawMember } from '@core/gateway/normalize';

export interface MemberClientEvents {
  /** When the user was last here. Null when they're back. */
  IDLE_CHANGE: { idleSince: number | null };

  AFK_CHANGE: { isAfk: boolean };

  /** Members that came with an answer of the API. */
  MEMBERS_LOADED: { guildId: string; members: RawMember[] };

  /** How many people have each role, by its id. */
  ROLE_MEMBER_COUNTS_LOADED: { guildId: string; counts: Record<string, number> };

  /** Nothing from the gateway says so. */
  MEMBER_TIMEOUT_END: { guildId: string; userId: string };
}
