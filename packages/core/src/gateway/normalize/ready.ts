import type { RestrictedGuild } from '@core/events';
import type {
  ActivityInstance,
  ConnectedAccount,
  Consents,
  GameRelationship,
  GatewayReadState,
  GuildJoinRequest,
  GuildSettings,
  Member,
  Presence,
  Relationship,
  Session,
  User,
} from '@core/types';
import { decodeSettings, type UserSettings } from '@core/userSettings';
import { getUsers, toChannel, toGuildSettings, toMember, toPresence } from './entities';
import { isUnavailable, toGuildBundle, type GuildBundle } from './guild';
import type { ArrivedChannel, RawReady, RawReadySupplemental, RawVoiceState } from './rawTypes';

export interface AdDataLocks {
  activity: boolean;
  thirdParty: boolean;
}

export interface ReadyPayload {
  user: User;

  /** Everyone in the rest of the payload. */
  users: User[];

  guilds: GuildBundle[];

  /** Servers that are down. */
  unavailableGuildIds: string[];

  /** Servers that aren't allowed where the user is. */
  restrictedGuilds: RestrictedGuild[];

  privateChannels: ArrivedChannel[];
  readStates: GatewayReadState[];
  guildSettings: GuildSettings[];
  userSettings: UserSettings;
  relationships: Relationship[];
  gameRelationships: GameRelationship[];
  sessionId: string;

  /** Everywhere the account is online. */
  sessions: Session[];

  connectedAccounts: ConnectedAccount[];
  friendSuggestionCount: number;

  /** What the user has to do before they can go on, like verifying their email. */
  requiredAction: string | null;

  /** Where Discord thinks the user is, like `US`. */
  countryCode: string | null;

  /** What needs an age check where the user is, as `AgeGatedFeature`. */
  ageGatedFeatures: number;

  /** Settings that start with what teens get, as `TeenDefault`. */
  teenDefaults: number;

  /** What the user lets Discord do with their data. Only some of it. */
  consents: Consents;

  /** Whether they can't change if their activity is used for ads, and what Discord gets from others. */
  adDataLocks: AdDataLocks;

  /** The kinds of two-factor authentication that are set up. */
  authenticatorTypes: number[];

  /** Which of the devices that are logged in this one is. */
  authSessionId: string | null;

  notificationFlags: number;
  guildJoinRequests: GuildJoinRequest[];

  /** Pictures that were checked with an older version are checked again. */
  contentScanVersion: number | null;

  /** Replaces the token that was used to connect. */
  newToken?: string;
}

/** Sent right after READY with what isn't needed to show the app. */
export interface ReadySupplementalPayload {
  members: Record<string, Member[]>;
  presences: Presence[];
  privateChannels: ArrivedChannel[];
  users: User[];

  /** By server id. */
  voiceStates: Record<string, RawVoiceState[]>;

  /** By server id. */
  activityInstances: Record<string, ActivityInstance[]>;

  /** Servers that went down since `READY`. */
  unavailableGuildIds: string[];
}

const toAdDataLocks = (raw: RawReady): AdDataLocks => {
  const isLocked = raw.ad_personalization_toggles_disabled ?? null;

  // The others don't count without it.
  if (isLocked === null) {
    return { activity: false, thirdParty: false };
  }

  const activity = raw.ad_personalization_first_party_locked ?? isLocked;

  return { activity, thirdParty: activity || (raw.ad_personalization_third_party_locked ?? isLocked) };
};

export const normalizeReady = (raw: RawReady): ReadyPayload => {
  const gameRelationships = raw.game_relationships ?? [];

  const guilds = raw.guilds.flatMap((guild, index) => {
    return isUnavailable(guild) ? [] : [toGuildBundle(guild, raw.merged_members?.[index])];
  });

  return {
    user: raw.user,

    users: [
      raw.user,
      ...(raw.users ?? []),
      ...getUsers(raw.private_channels),
      ...getUsers(gameRelationships),
      ...guilds.flatMap(({ users }) => users),
    ],

    guilds,

    unavailableGuildIds: raw.guilds
      .filter((guild) => isUnavailable(guild) && !guild.geo_restricted)
      .map(({ id }) => id),

    restrictedGuilds: raw.guilds
      .filter((guild) => guild.geo_restricted)
      .map(({ id, name, icon }) => ({ id, name, icon })),

    privateChannels: raw.private_channels.map((channel) => toChannel(channel)),
    readStates: raw.read_state?.entries ?? [],
    guildSettings: (raw.user_guild_settings?.entries ?? []).map(toGuildSettings),
    userSettings: decodeSettings('settings', raw.user_settings_proto ?? ''),
    relationships: raw.relationships,
    gameRelationships: gameRelationships.map(({ user: _user, ...relationship }) => relationship),
    sessionId: raw.session_id,
    sessions: raw.sessions ?? [],
    connectedAccounts: raw.connected_accounts ?? [],
    friendSuggestionCount: raw.friend_suggestion_count ?? 0,
    requiredAction: raw.required_action ?? null,
    countryCode: raw.country_code ?? null,
    ageGatedFeatures: raw.regional_feature_config?.age_gated_features ?? 0,
    teenDefaults: raw.regional_feature_config?.teen_by_default_settings ?? 0,
    consents: raw.consents ?? {},
    adDataLocks: toAdDataLocks(raw),
    authenticatorTypes: raw.auth?.authenticator_types ?? [],
    authSessionId: raw.auth_session_id_hash ?? null,
    notificationFlags: raw.notification_settings?.flags ?? 0,
    guildJoinRequests: raw.guild_join_requests ?? [],
    contentScanVersion: raw.explicit_content_scan_version ?? null,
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

    activityInstances: Object.fromEntries(
      raw.guilds.map(({ id, activity_instances: instances = [] }) => [id, instances]),
    ),

    unavailableGuildIds: raw.guilds.filter(({ unavailable }) => unavailable).map(({ id }) => id),
  };
};
