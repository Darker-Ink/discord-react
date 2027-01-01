import type { APIUser, GatewayActivity } from 'discord-api-types/v10';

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

export type ClientStatus = Partial<Record<'desktop' | 'mobile' | 'web' | 'embedded' | 'vr', Status>>;

export interface Presence {
  user: PartialUser;
  guild_id?: string;
  status: Status;

  /** The status on each kind of device. */
  client_status?: ClientStatus;

  activities?: Activity[];

  /** Not shown, but the user can still be joined through them. */
  hidden_activities?: Activity[];

  /** In milliseconds. Of two presences the newer one is right. */
  processed_at_timestamp?: number;
}

export interface Activity extends Partial<Omit<GatewayActivity, 'type' | 'name' | 'emoji'>> {
  /** One of `ActivityType`, or a newer kind. */
  type: number;

  name: string;
  emoji?: { id?: string | null; name: string; animated?: boolean } | null;
}

export interface Relationship {
  /** The other user's id. */
  id: string;

  type: number;
  nickname?: string | null;
  user_ignored?: boolean;
}
