import { intl, t } from '@discord/i18n';

const SCOPES = new Map(
  Object.entries({
    'activities.invites.write': t.SCOPE_ACTIVITIES_INVITES_WRITE,
    'activities.read': t.SCOPE_ACTIVITIES_READ,
    'activities.write': t.SCOPE_ACTIVITIES_WRITE,
    'application_identities.write': t.SCOPE_APPLICATION_IDENTITIES_WRITE,
    'applications.builds.read': t.SCOPE_APPLICATIONS_BUILDS_READ,
    'applications.builds.upload': t.SCOPE_APPLICATIONS_BUILDS_UPLOAD,
    'applications.commands': t.SCOPE_APPLICATIONS_COMMANDS,
    'applications.commands.permissions.update': t.SCOPE_APPLICATIONS_COMMANDS_PERMISSIONS_UPDATE,
    'applications.commands.update': t.SCOPE_APPLICATIONS_COMMANDS_UPDATE,
    'applications.entitlements': t.SCOPE_APPLICATIONS_ENTITLEMENTS,
    'applications.store.update': t.SCOPE_APPLICATIONS_STORE_UPDATE,
    bot: t.SCOPE_BOT,
    connections: t.SCOPE_CONNECTIONS,
    'dm_channels.messages.read': t.SCOPE_DM_CHANNELS_MESSAGES_READ,
    'dm_channels.messages.write': t.SCOPE_DM_CHANNELS_MESSAGES_WRITE,
    'dm_channels.read': t.SCOPE_DM_CHANNELS_READ,
    email: t.SCOPE_EMAIL,
    'gateway.connect': t.SCOPE_GATEWAY_CONNECT,
    'gdm.join': t.SCOPE_GDM_JOIN,
    guilds: t.SCOPE_GUILDS,
    'guilds.channels.read': t.SCOPE_GUILDS_CHANNELS_READ,
    'guilds.join': t.SCOPE_GUILDS_JOIN,
    identify: t.SCOPE_IDENTIFY,
    'identify.premium': t.SCOPE_IDENTIFY_PREMIUM,
    'managed_platform.application_identities.write': t.SCOPE_MANAGED_PLATFORM_APPLICATION_IDENTITIES_WRITE,
    'messages.read': t.SCOPE_MESSAGES_READ,
    openid: t.SCOPE_OPENID,
    'orbs_arcade.play': t.SCOPE_ORBS_ARCADE_PLAY,
    'payment_sources.country_code': t.SCOPE_PAYMENT_SOURCES_COUNTRY_CODE,
    'personal.activities.write': t.SCOPE_ACTIVITIES_WRITE,
    'personal.dm_channels.messages.read': t.SCOPE_DM_CHANNELS_MESSAGES_READ,
    'personal.dm_channels.messages.search': t.SCOPE_DM_CHANNELS_MESSAGES_SEARCH,
    'personal.dm_channels.read': t.SCOPE_DM_CHANNELS_READ,
    'personal.guilds.channels.messages.read': t.SCOPE_GUILDS_CHANNELS_MESSAGES_READ,
    'personal.guilds.channels.read': t.SCOPE_GUILDS_CHANNELS_READ,
    'personal.guilds.messages.search': t.SCOPE_GUILDS_MESSAGES_SEARCH,
    'personal.mentions.read': t.SCOPE_MENTIONS_READ,
    'personal.relationships.read': t.SCOPE_RELATIONSHIPS_READ,
    'presences.read': t.SCOPE_PRESENCES_READ,
    'presences.write': t.SCOPE_PRESENCES_WRITE,
    'relationships.read': t.SCOPE_RELATIONSHIPS_READ,
    'relationships.write': t.SCOPE_RELATIONSHIPS_WRITE,
    'role_connections.write': t.SCOPE_ROLE_CONNECTIONS_WRITE,
    rpc: t.SCOPE_RPC,
    'rpc.activities.write': t.SCOPE_RPC_ACTIVITIES_WRITE,
    'rpc.notifications.read': t.SCOPE_RPC_NOTIFICATIONS_READ,
    'rpc.screenshare.read': t.SCOPE_RPC_SCREENSHARE_READ,
    'rpc.screenshare.write': t.SCOPE_RPC_SCREENSHARE_WRITE,
    'rpc.video.read': t.SCOPE_RPC_VIDEO_READ,
    'rpc.video.write': t.SCOPE_RPC_VIDEO_WRITE,
    'rpc.voice.read': t.SCOPE_RPC_VOICE_READ,
    'rpc.voice.write': t.SCOPE_RPC_VOICE_WRITE,
    voice: t.SCOPE_VOICE,
  }),
);

const SOCIAL_LAYER = 'sdk.social_layer';
const SOCIAL_LAYER_PRESENCE = 'sdk.social_layer_presence';
const IDENTITIES = 'application_identities.write';

const getMessages = (scope: string, scopes: string[]) => {
  const identities = scopes.includes(IDENTITIES) ? [] : [t.SCOPE_APPLICATION_IDENTITIES_WRITE];

  switch (scope) {
    case 'applications.commands':
      return [t.SCOPE_APPLICATIONS_COMMANDS, t.SCOPE_APPLICATIONS_COMMANDS_DIRECT_MESSAGES];

    case 'guilds.members.read':
      return [scopes.includes('voice') ? t.SCOPE_VOICE_GUILDS_MEMBERS_READ : t.SCOPE_GUILDS_MEMBERS_READ];

    case SOCIAL_LAYER_PRESENCE:
      return [
        t.SCOPE_SOCIAL_LAYER_FRIENDS_MANAGE,
        t.SCOPE_SOCIAL_LAYER_FRIENDS_READ,
        t.SCOPE_SOCIAL_LAYER_ACTIVITY,
        t.SCOPE_SOCIAL_LAYER_GAME_INVITES,
        ...identities,
      ];

    case SOCIAL_LAYER:
      return [
        t.SCOPE_SOCIAL_LAYER_FRIENDS_MANAGE,
        t.SCOPE_SOCIAL_LAYER_GUILDS,
        t.SCOPE_SOCIAL_LAYER_FRIENDS_READ,
        t.SCOPE_SOCIAL_LAYER_ACTIVITY,
        t.SCOPE_SOCIAL_LAYER_MESSAGES,
        ...identities,
      ];

    default: {
      const message = SCOPES.get(scope);

      return message ? [message] : [];
    }
  }
};

/** What an app may do with these OAuth2 scopes, in words. Unknown ones stay as they are. */
export const describeScopes = (scopes: string[]) => {
  return scopes.flatMap((scope) => {
    const messages = getMessages(scope, scopes);

    return messages.length > 0 ? messages.map((message) => intl.string(message)) : [scope];
  });
};

/** Lets an app handle friends and messages inside a game. */
export const hasSocialLayer = (scopes: string[]) => {
  return scopes.some((scope) => scope === SOCIAL_LAYER || scope === SOCIAL_LAYER_PRESENCE);
};
