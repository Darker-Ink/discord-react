import type { APIUser, GatewayActivity } from 'discord-api-types/v10';

/** The font, effect and colors of a display name. */
export interface DisplayNameStyles {
  font_id: number;
  effect_id: number;
  colors: number[];
}

export interface User extends APIUser {
  /** Only the user's own. The kinds of two-factor authentication that are set up, as `AuthenticatorType`. */
  authenticator_types?: number[];

  /** Only of the own user. */
  phone?: string | null;

  display_name_styles?: DisplayNameStyles | null;

  /** For the user's own account. Null when they never said how old they are. */
  nsfw_allowed?: boolean | null;

  /** One of `AgeStatus`. Only the user's own. */
  age_verification_status?: number;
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

  /** When they became friends, or the request was sent. */
  since?: string;

  /** What was written with the request. */
  note?: string | null;

  is_spam_request?: boolean;

  /** From someone without a friend or a small server in common. */
  stranger_request?: boolean;

  /** The game that the request was sent in. */
  origin_application_id?: string | null;
}

/** Someone the user may know, from their contacts or a connected account. */
export interface FriendSuggestion {
  suggested_user: User;
  reasons: { type: number; platform_type: string; name: string }[];
  from_suggested_user_contacts?: boolean;
  mutual_friends_count?: number;

  /** What they're called in the contacts. */
  contact_names?: string[];
}
