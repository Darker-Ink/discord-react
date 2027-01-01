import type { APIExtendedInvite, APIGuildWelcomeScreen, APIInvite, APIInviteGuild } from 'discord-api-types/v10';
import type { GuildJoinRequest, GuildProfile, VerificationForm } from './guildEntry';

export interface InviteGuild extends APIInviteGuild {
  welcome_screen?: APIGuildWelcomeScreen | null;
}

/** An invite to a server, a group DM or to be friends. What accounts get has more than what bots get. */
export interface Invite extends Omit<APIInvite, 'guild'> {
  guild?: InviteGuild;
  guild_id?: string;
  profile?: GuildProfile | null;

  /** How many friends of the user are in there. */
  friends_count?: number;

  /** From someone in the user's contacts. */
  is_contact?: boolean;

  /** Whether the nickname can be picked while joining. */
  is_nickname_changeable?: boolean;

  /** Where the link leads to. */
  target_channel_id?: string | null;

  target_message_id?: string | null;
}

/** The answer to using an invite. */
export interface AcceptedInvite extends Invite {
  /** False when the user was there already. */
  new_member?: boolean;

  /** There are rules to agree to. */
  show_verification_form?: boolean;

  member_verification_form?: VerificationForm | null;

  /** The server wants to approve the user first. */
  join_request?: GuildJoinRequest | null;
}

/** One that the user can manage, with how often it was used. */
export type ManagedInvite = Omit<Invite, 'guild'> &
  Pick<APIExtendedInvite, 'uses' | 'max_uses' | 'max_age' | 'temporary' | 'created_at'> & { guild?: InviteGuild };
