import { ApplicationIntegrationType, type APIApplication, type APITeam } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import { chunk } from '@core/lib';
import type { Channel, Game, User } from '@core/types';
import type { ActionContext } from './context';
import { createBatch } from './createBatch';

export type Application = APIApplication &
  Pick<Game, 'content_classification'> & {
    /** The app of the company that it belongs to. */
    parent_id?: string | null;

    /** Where a game or its company connects its accounts with Discord. */
    connection_entrypoint_url?: string | null;
  };

/** Access that the user gave an app. */
export interface AppAuthorization {
  id: string;
  scopes: string[];

  /** What the app has to tell people: 1 is seeing the IP address, 2 is showing ads. */
  disclosures?: number[];

  application: Application;
}

/** What the link of an app asks for. */
export interface AuthorizeRequest {
  clientId: string;

  /** Without them it's what the app is set up to ask for. */
  scopes?: string[];

  responseType?: string;
  redirectUri?: string;
  state?: string;
  nonce?: string;
  codeChallenge?: string;
  codeChallengeMethod?: string;

  /** To a server or to the user. */
  integrationType?: ApplicationIntegrationType;
}

export interface AuthorizeInfo {
  application: Application;
  user: User;

  /** The user gave it the same access before. */
  authorized: boolean;

  integration_type?: ApplicationIntegrationType;
  redirect_uri?: string | null;
  bot?: User & { approximate_guild_count?: number };

  /** Where the app can be added. */
  guilds?: { id: string; name: string; icon: string | null; mfa_level: number; permissions: string }[];
}

export interface AuthorizeAnswer {
  /** False sends the user back to the app with an error. */
  isAllowed: boolean;

  guildId?: string;

  /** For a webhook in this channel, or to add the app to a group DM. */
  channelId?: string;

  permissions?: string;

  /** The channel that's open. */
  openChannel?: Pick<Channel, 'id' | 'type' | 'guild_id'>;
}

/** What an app has to tell people about itself, like `AppAuthorization.disclosures`. */
export interface AppDisclosures {
  disclosures: number[];

  /** The user has seen these. */
  acked_disclosures: number[];

  all_acked: boolean;
}

/** What Discord gets instead of a channel when none is open. */
const NO_LOCATION = { guild_id: '10000', channel_id: '10000', channel_type: 10000 };

/** What's looking, for Discord: the list of apps in the message input. */
const DIRECTORY_SOURCE = 1;

/** A service to connect, not an app with commands. */
const CONNECTION_RESULT = 3;

interface RawDirectorySearch {
  results: { type: number; data: Application }[];
  num_pages: number;
}

/** How many apps one request can have. */
const MAX_APPLICATIONS = 50;

const toAuthorizeQuery = (request: AuthorizeRequest) => ({
  client_id: request.clientId,
  response_type: request.responseType,
  redirect_uri: request.redirectUri,
  code_challenge: request.codeChallenge,
  code_challenge_method: request.codeChallengeMethod,
  scope: request.scopes?.join(' '),
  state: request.state,
  nonce: request.nonce,
});

export const createApplicationActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const getLocale = () => stores.userSettings.getState().settings?.localization?.locale?.value || 'en-US';

  /** Leaves out the ones that don't exist. */
  const getMany = async (applicationIds: string[]) => {
    const pages = chunk(applicationIds, MAX_APPLICATIONS).map((page) => {
      return rest.get<APIApplication[]>(Routes.applications.allPublic, { query: { application_ids: page } });
    });

    const applications = (await Promise.all(pages)).flat();
    const foundIds = new Set(applications.map(({ id }) => id));
    const missingIds = applicationIds.filter((id) => !foundIds.has(id));

    if (missingIds.length > 0) {
      dispatcher.dispatch('APPLICATIONS_NOT_FOUND', { applicationIds: missingIds });
    }

    return applications;
  };

  /** What's loading or was asked for before, so that an app that fails isn't asked for again and again. */
  const requestedIds = new Set<string>();

  dispatcher.subscribe('READY', () => requestedIds.clear());

  const loadKnown = createBatch(MAX_APPLICATIONS, async (applicationIds) => {
    dispatcher.dispatch('WIDGET_APPLICATIONS_LOADED', { applications: await getMany(applicationIds).catch(() => []) });
  });

  return {
    get: (applicationId: string, { withGuild = false } = {}) => {
      return rest.get<APIApplication>(Routes.applications.public(applicationId), { query: { with_guild: withGuild } });
    },

    getMany,

    /**
     * Puts the names and icons of apps in `widgetConfigs.applications`, unless they're there already. Every row of a list can
     * call it: what's asked for at the same time is one request.
     */
    ensure: async (applicationIds: string[]) => {
      const known = stores.widgetConfigs.getState().applications;
      const unknown = [...new Set(applicationIds)].filter((id) => !known[id] && !requestedIds.has(id));

      unknown.forEach((id) => requestedIds.add(id));
      await Promise.all(unknown.map(loadKnown));
    },

    /** The teams of developers that the user is in. */
    getTeams: () => {
      return rest.get<APITeam[]>(Routes.teams, { query: { include_payout_account_status: true } });
    },

    /** The apps the user gave access. */
    getAuthorizations: () => rest.get<AppAuthorization[]>(Routes.oauth2.tokens),

    /** Looks for apps that the user can add, for their commands. Starts at page 1. */
    search: async (query: string, { guildId, page = 1 }: { guildId?: string; page?: number } = {}) => {
      const { results, num_pages: pages } = await rest.get<RawDirectorySearch>(Routes.applications.directory, {
        query: {
          query,
          guild_id: guildId,
          page,
          locale: getLocale(),
          integration_type: ApplicationIntegrationType.UserInstall,
          min_user_install_command_count: 1,
          exclude_apps_with_custom_install_url: true,
          exclude_non_embedded_apps: false,
          exclude_embedded_apps_without_primary_entry_point_app_command: true,
          source: DIRECTORY_SOURCE,
        },
      });

      return { applications: results.flatMap(({ type, data }) => (type === CONNECTION_RESULT ? [] : [data])), pages };
    },

    /** Takes the access away. */
    deauthorize: (authorizationId: string) => rest.delete(Routes.oauth2.token(authorizationId)),

    getAuthorizeInfo: (request: AuthorizeRequest) => {
      return rest.get<AuthorizeInfo>(Routes.oauth2.authorize, {
        query: { ...toAuthorizeQuery(request), integration_type: request.integrationType },
      });
    },

    /** Resolves with the address to go to next. */
    authorize: async (request: AuthorizeRequest, answer: AuthorizeAnswer) => {
      const { isAllowed, guildId, channelId, permissions, openChannel } = answer;

      const { location } = await rest.post<{ location: string }>(Routes.oauth2.authorize, {
        query: toAuthorizeQuery(request),
        body: {
          authorize: isAllowed,
          guild_id: guildId,
          ...(channelId && { [guildId ? 'webhook_channel_id' : 'channel_id']: channelId }),
          permissions,
          integration_type: request.integrationType,

          location_context: {
            ...NO_LOCATION,
            ...(openChannel && { channel_id: openChannel.id, channel_type: openChannel.type }),
            ...(openChannel?.guild_id && { guild_id: openChannel.guild_id }),
          },
        },
      });

      return location;
    },

    getDisclosures: (applicationId: string) => {
      return rest.get<AppDisclosures>(Routes.applications.disclosures(applicationId));
    },

    /** Remembers that the user has seen them. */
    acceptDisclosures: (applicationId: string, disclosures: number[]) => {
      return rest.post(Routes.applications.disclosures(applicationId), { body: { disclosures } });
    },

    /** Where an app can make a webhook. */
    getWebhookChannels: (guildId: string) => {
      return rest.get<{ id: string; name: string }[]>(Routes.oauth2.webhookChannels, { query: { guild_id: guildId } });
    },
  };
};
