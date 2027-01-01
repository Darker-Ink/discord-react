import { intl, t, type PlainMessage } from '@discord/i18n';

export const Scope = {
  Bot: 'bot',
  Commands: 'applications.commands',
  Webhook: 'webhook.incoming',
  SocialLayer: 'sdk.social_layer',
  SocialLayerPresence: 'sdk.social_layer_presence',
  WriteMessages: 'dm_channels.messages.write',
  ApplicationIdentities: 'application_identities.write',
  Voice: 'voice',
  GuildMembers: 'guilds.members.read',
} as const;

const SOCIAL_LAYER_PRESENCE = [
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_FRIENDS,
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_PRESENCES,
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_ACTIVITY,
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_GAME_INVITES,
];

const SOCIAL_LAYER = [
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_FRIENDS,
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_MEMBERSHIPS,
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_PRESENCES,
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_ACTIVITY,
  t.OAUTH2_SCOPE_SDK_SOCIAL_LAYER_MESSAGES,
];

/** What each scope lets an app do, in the order it's shown. */
const DESCRIPTIONS = {
  bot: [t.OAUTH2_SCOPE_BOT],
  openid: [t.OAUTH2_SCOPE_OPENID],
  identify: [t.OAUTH2_SCOPE_IDENTIFY],
  'identify.premium': [t.OAUTH2_SCOPE_IDENTIFY_PREMIUM],
  email: [t.OAUTH2_SCOPE_EMAIL],
  connections: [t.OAUTH2_SCOPE_CONNECTIONS],
  'messages.read': [t.OAUTH2_SCOPE_MESSAGES_READ],
  guilds: [t.OAUTH2_SCOPE_GUILDS],
  'guilds.join': [t.OAUTH2_SCOPE_GUILDS_JOIN],
  'guilds.members.read': [t.OAUTH2_SCOPE_GUILDS_MEMBERS_READ],
  'guilds.channels.read': [t.OAUTH2_SCOPE_GUILDS_CHANNELS_READ],
  'gdm.join': [t.OAUTH2_SCOPE_GDM_JOIN],
  rpc: [t.OAUTH2_SCOPE_RPC],
  'rpc.notifications.read': [t.OAUTH2_SCOPE_RPC_NOTIFICATIONS_READ],
  'rpc.voice.read': [t.OAUTH2_SCOPE_RPC_VOICE_READ],
  'rpc.voice.write': [t.OAUTH2_SCOPE_RPC_VOICE_WRITE],
  'rpc.video.read': [t.OAUTH2_SCOPE_RPC_VIDEO_READ],
  'rpc.video.write': [t.OAUTH2_SCOPE_RPC_VIDEO_WRITE],
  'rpc.screenshare.read': [t.OAUTH2_SCOPE_RPC_SCREENSHARE_READ],
  'rpc.screenshare.write': [t.OAUTH2_SCOPE_RPC_SCREENSHARE_WRITE],
  'rpc.activities.write': [t.OAUTH2_SCOPE_RPC_ACTIVITIES_WRITE],
  'application_identities.write': [t.OAUTH2_SCOPE_APPLICATION_IDENTITIES_WRITE],
  'managed_platform.application_identities.write': [t.OAUTH2_SCOPE_MANAGED_PLATFORM_APPLICATION_IDENTITIES_WRITE],
  'applications.builds.upload': [t.OAUTH2_SCOPE_APPLICATIONS_BUILDS_UPLOAD],
  'applications.builds.read': [t.OAUTH2_SCOPE_APPLICATIONS_BUILDS_READ],
  'applications.commands': [t.OAUTH2_SCOPE_APPLICATIONS_COMMANDS],
  'applications.commands.update': [t.OAUTH2_SCOPE_APPLICATIONS_COMMANDS_UPDATE],
  'applications.commands.permissions.update': [t.OAUTH2_SCOPE_APPLICATIONS_COMMANDS_PERMISSIONS_UPDATE],
  'applications.store.update': [t.OAUTH2_SCOPE_APPLICATIONS_STORE_UPDATE],
  'applications.entitlements': [t.OAUTH2_SCOPE_APPLICATIONS_ENTITLEMENTS],
  'activities.invites.write': [t.OAUTH2_SCOPE_ACTIVITIES_INVITES_WRITE],
  'activities.read': [t.OAUTH2_SCOPE_ACTIVITIES_READ],
  'activities.write': [t.OAUTH2_SCOPE_ACTIVITIES_WRITE],
  'orbs_arcade.play': [t.OAUTH2_SCOPE_ORBS_ARCADE_PLAY],
  'relationships.read': [t.OAUTH2_SCOPE_RELATIONSHIPS_READ],
  'relationships.write': [t.OAUTH2_SCOPE_RELATIONSHIPS_WRITE],
  voice: [t.OAUTH2_SCOPE_VOICE],
  'dm_channels.read': [t.OAUTH2_SCOPE_DM_CHANNELS_READ],
  'dm_channels.messages.read': [t.OAUTH2_SCOPE_DM_CHANNELS_MESSAGES_READ],
  'dm_channels.messages.write': [t.OAUTH2_SCOPE_DM_CHANNELS_MESSAGES_WRITE],
  'personal.relationships.read': [t.OAUTH2_SCOPE_RELATIONSHIPS_READ],
  'personal.dm_channels.read': [t.OAUTH2_SCOPE_DM_CHANNELS_READ],
  'personal.dm_channels.messages.read': [t.OAUTH2_SCOPE_DM_CHANNELS_MESSAGES_READ],
  'personal.guilds.channels.read': [t.OAUTH2_SCOPE_GUILDS_CHANNELS_READ],
  'personal.guilds.channels.messages.read': [t.OAUTH2_SCOPE_GUILDS_CHANNELS_MESSAGES_READ],
  'personal.activities.write': [t.OAUTH2_SCOPE_ACTIVITIES_WRITE],
  'personal.mentions.read': [t.OAUTH2_SCOPE_MENTIONS_READ],
  'personal.guilds.messages.search': [t.OAUTH2_SCOPE_GUILDS_MESSAGES_SEARCH],
  'personal.dm_channels.messages.search': [t.OAUTH2_SCOPE_DM_CHANNELS_MESSAGES_SEARCH],
  'role_connections.write': [t.OAUTH2_SCOPE_ROLE_CONNECTIONS_WRITE],
  'presences.read': [t.OAUTH2_SCOPE_PRESENCES_READ],
  'presences.write': [t.OAUTH2_SCOPE_PRESENCES_WRITE],
  'gateway.connect': [t.OAUTH2_SCOPE_GATEWAY_CONNECT],
  'payment_sources.country_code': [t.OAUTH2_SCOPE_PAYMENT_SOURCES_COUNTRY_CODE],
  'sdk.social_layer_presence': SOCIAL_LAYER_PRESENCE,
  'sdk.social_layer': SOCIAL_LAYER,
} satisfies Record<string, PlainMessage[]>;

type KnownScope = keyof typeof DESCRIPTIONS;

const KNOWN_SCOPES = Object.keys(DESCRIPTIONS) as KnownScope[];

/** Every scope that an app can ask for in this window. */
export const isScope = (scope: string) => scope === Scope.Webhook || scope in DESCRIPTIONS;

/** Bots come with commands, and one scope is only for Discord's servers. */
export const getRequestedScopes = (scopes: string[]) => {
  const shown = scopes.filter((scope) => scope !== 'rpc.api');

  return shown.includes(Scope.Bot) && !shown.includes(Scope.Commands) ? [...shown, Scope.Commands] : shown;
};

/** The ones that are listed. A webhook has a field of its own instead. */
export const getListedScopes = (scopes: string[]) => KNOWN_SCOPES.filter((scope) => scopes.includes(scope));

export const isSocialLayer = (scopes: string[]) => {
  return scopes.includes(Scope.SocialLayer) || scopes.includes(Scope.SocialLayerPresence);
};

const getMessages = (scope: KnownScope, scopes: string[]): PlainMessage[] => {
  if (scope === Scope.GuildMembers && scopes.includes(Scope.Voice)) {
    return [t.OAUTH2_SCOPE_GUILDS_MEMBERS_READ_WITH_VOICE];
  }

  const isWithoutIdentities = isSocialLayer([scope]) && !scopes.includes(Scope.ApplicationIdentities);

  return isWithoutIdentities
    ? [...DESCRIPTIONS[scope], t.OAUTH2_SCOPE_APPLICATION_IDENTITIES_WRITE]
    : DESCRIPTIONS[scope];
};

export const describeScope = (scope: KnownScope, scopes: string[]) => {
  return getMessages(scope, scopes).map((message) => intl.string(message));
};

/** Scopes that let an app read messages, but not write them. */
const READS_MESSAGES = [
  'messages.read',
  'dm_channels.messages.read',
  'personal.dm_channels.messages.read',
  'personal.dm_channels.messages.search',
  'personal.guilds.channels.messages.read',
  'personal.guilds.messages.search',
  'personal.mentions.read',
];

/** Whether the app can read and write messages as the user. */
export const describeMessageAccess = (scopes: string[]) => {
  if (scopes.includes(Scope.WriteMessages) || scopes.includes(Scope.SocialLayer)) {
    return intl.format(t.OAUTH2_CAN_READ_SEND_NOTICE, {});
  }

  return scopes.some((scope) => READS_MESSAGES.includes(scope))
    ? intl.format(t.OAUTH2_CAN_READ_NOTICE, {})
    : intl.format(t.OAUTH2_CANNOT_READ_SEND_NOTICE, {});
};

/** One of them is in every list, as something the app can't do. */
const JOKES = [
  t.OAUTH2_SCOPE_FAKE_BAKE_CAKE,
  t.OAUTH2_SCOPE_FAKE_SEAFOOD_DINNER,
  t.OAUTH2_SCOPE_FAKE_EXISTENTIAL_CRISIS,
  t.OAUTH2_SCOPE_FAKE_KOMBUCHA,
  t.OAUTH2_SCOPE_FAKE_SOLVE_MYSTERY,
  t.OAUTH2_SCOPE_FAKE_MIXTAPE,
  t.OAUTH2_SCOPE_FAKE_HAPPY_TREE,
  t.OAUTH2_SCOPE_FAKE_BEDTIME_STORY,
];

export const pickJoke = () => JOKES[Math.floor(Math.random() * JOKES.length)]!;
