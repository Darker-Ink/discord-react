import type {
  Channel,
  GatewayReadState,
  GuildSettings,
  Member,
  Presence,
  Relationship,
  User,
  VoiceState,
} from '@core/types';
import { decodeUserSettings, type UserSettings } from '@core/userSettings';
import { getUsers, toChannel, toMember, toPresence } from './entities';
import { toGuildBundle, type GuildBundle } from './guild';
import type { RawReady, RawReadySupplemental } from './rawTypes';

export interface ReadyPayload {
  user: User;

  /** Everyone in the rest of the payload. */
  users: User[];

  guilds: GuildBundle[];
  unavailableGuildIds: string[];
  privateChannels: Channel[];
  readStates: GatewayReadState[];
  guildSettings: GuildSettings[];
  userSettings: UserSettings;
  relationships: Relationship[];
  sessionId: string;

  /** Replaces the token that was used to connect. */
  newToken?: string;
}

/** Sent right after READY with what isn't needed to show the app. */
export interface ReadySupplementalPayload {
  members: Record<string, Member[]>;
  presences: Presence[];
  privateChannels: Channel[];
  users: User[];

  /** By server id. */
  voiceStates: Record<string, VoiceState[]>;
}

export const normalizeReady = (raw: RawReady): ReadyPayload => {
  const guilds = raw.guilds.flatMap((guild, index) => {
    return guild.unavailable ? [] : [toGuildBundle(guild, raw.merged_members?.[index])];
  });

  return {
    user: raw.user,
    users: [raw.user, ...(raw.users ?? []), ...getUsers(raw.private_channels), ...guilds.flatMap(({ users }) => users)],
    guilds,
    unavailableGuildIds: raw.guilds.filter(({ unavailable }) => unavailable).map(({ id }) => id),
    privateChannels: raw.private_channels.map((channel) => toChannel(channel)),
    readStates: raw.read_state?.entries ?? [],
    guildSettings: raw.user_guild_settings?.entries ?? [],
    userSettings: decodeUserSettings(raw.user_settings_proto ?? ''),
    relationships: raw.relationships,
    sessionId: raw.session_id,
    newToken: raw.auth_token,
  };
};

export const normalizeReadySupplemental = (raw: RawReadySupplemental): ReadySupplementalPayload => {
  const privateChannels = raw.lazy_private_channels ?? [];
  const members = raw.merged_members ?? [];

  const guildPresences = raw.guilds.flatMap(({ id }, index) => {
    return (raw.merged_presences?.guilds?.[index] ?? []).map((presence) => ({ ...toPresence(presence), guild_id: id }));
  });

  return {
    members: Object.fromEntries(raw.guilds.map(({ id }, index) => [id, (members[index] ?? []).map(toMember)])),
    presences: [...guildPresences, ...(raw.merged_presences?.friends ?? []).map(toPresence)],
    privateChannels: privateChannels.map((channel) => toChannel(channel)),
    users: [...getUsers(privateChannels), ...getUsers(members.flat())],
    voiceStates: Object.fromEntries(raw.guilds.map(({ id, voice_states: states = [] }) => [id, states])),
  };
};
