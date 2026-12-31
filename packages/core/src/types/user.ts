import type { APIUser } from 'discord-api-types/v10';

/** The font, effect and colors of a display name. */
export interface DisplayNameStyles {
  font_id: number;
  effect_id: number;
  colors: number[];
}

export interface User extends APIUser {
  display_name_styles?: DisplayNameStyles | null;
}

export type PartialUser = Pick<User, 'id'> & Partial<User>;

export type Status = 'online' | 'idle' | 'dnd' | 'offline' | 'invisible' | 'unknown';

export interface Presence {
  user: PartialUser;
  guild_id?: string;
  status: Status;
  client_status?: Partial<Record<'desktop' | 'mobile' | 'web' | 'embedded' | 'vr', Status>>;
  activities?: Activity[];
}

export interface Activity {
  type: number;
  name: string;
  state?: string | null;
  details?: string | null;
  emoji?: { id?: string | null; name: string; animated?: boolean } | null;
}

export const RelationshipType = {
  None: 0,
  Friend: 1,
  Blocked: 2,
  IncomingRequest: 3,
  OutgoingRequest: 4,
  Implicit: 5,
} as const;

export interface Relationship {
  /** The other user's id. */
  id: string;

  type: number;
  nickname?: string | null;
  user_ignored?: boolean;
}
