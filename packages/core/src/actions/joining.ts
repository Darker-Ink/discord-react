import type { APIGuildWelcomeScreen } from 'discord-api-types/v10';
import { ME, MINUTE, Routes } from '@core/constants';
import { isLurking } from '@core/guilds';
import type { GuildJoinRequest, GuildProfile, GuildSummary, VerificationField, VerificationForm } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** The answer to joining a server without an invite. There's none when the user is in it already. */
interface JoinedGuild {
  id: string;
  show_verification_form?: boolean;
  welcome_screen?: APIGuildWelcomeScreen | null;
  join_request?: GuildJoinRequest | null;
}

/** Getting into servers without an invite, and what they ask of new members. */
export const createJoiningActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  let loadingGuilds: Promise<void> | undefined;

  const setRequest = (guildId: string, request: GuildJoinRequest | null) => {
    dispatcher.dispatch('JOIN_REQUEST_CHANGE', { guildId, request });
  };

  const join = async (guildId: string, { lurk = false, source }: { lurk?: boolean; source?: string } = {}) => {
    const joined = await rest.put<JoinedGuild | undefined>(Routes.members.root(guildId, ME), {
      query: { lurker: lurk, session_id: lurk ? (stores.session.getState().sessionId ?? undefined) : undefined },
      context: source ? { source } : undefined,
      body: {},
    });

    if (joined?.join_request) {
      setRequest(guildId, joined.join_request);
    }

    if (joined?.welcome_screen) {
      dispatcher.dispatch('WELCOME_SCREEN_CHANGE', {
        guildId,
        screen: { value: joined.welcome_screen, isLoading: false, loadedAt: Date.now() },
      });
    }

    return joined;
  };

  const getOwnMember = (guildId: string) => {
    const userId = stores.currentUser.getState().user?.id ?? '';

    return stores.members.getState().members[guildId]?.[userId];
  };

  const loadVerificationForm = createLoader<VerificationForm>(context, {
    get: (guildId) => stores.memberVerification.getState().forms[guildId],
    set: (guildId, form) => dispatcher.dispatch('MEMBER_VERIFICATION_CHANGE', { guildId, form }),

    request: (guildId) => {
      const inviteKey = stores.invites.getState().keysByGuild[guildId];

      return rest.get<VerificationForm>(Routes.guilds.memberVerification(guildId), {
        query: { with_guild: !getOwnMember(guildId), invite_code: inviteKey?.split('?')[0] },
      });
    },

    maxAge: MINUTE,
  });

  return {
    /** Joins a public server. Throws when it isn't one. */
    join,

    /** Looks around in a public server without joining. It ends with the session, or with `stopLurking`. */
    lurk: (guildId: string) => join(guildId, { lurk: true }),

    /** Leaves the servers that the user only looks around in, but for these. */
    stopLurking: async (exceptIds: string[] = []) => {
      const lurked = Object.values(stores.guilds.getState().guilds).filter((guild) => {
        return !exceptIds.includes(guild.id) && isLurking(guild, getOwnMember(guild.id));
      });

      await Promise.allSettled(lurked.map(({ id }) => rest.delete(Routes.me.guild(id), { body: { lurking: true } })));
    },

    loadVerificationForm,

    /** Agrees to the rules and sends the answers, which are `response` in the fields. */
    submitVerificationForm: async (
      guildId: string,
      { version }: Pick<VerificationForm, 'version'>,
      fields: VerificationField[],
    ) => {
      const request = await rest.put<GuildJoinRequest>(Routes.members.joinRequest(guildId, ME), {
        body: { version, form_fields: fields },
      });

      setRequest(guildId, request);

      return request;
    },

    /** Takes the request to join back. */
    withdrawRequest: async (guildId: string) => {
      await rest.delete(Routes.members.joinRequest(guildId, ME));
      setRequest(guildId, null);
    },

    /** Starts over after a request was rejected. */
    restartRequest: async (guildId: string) => {
      const request = await rest.post<GuildJoinRequest>(Routes.members.joinRequest(guildId, ME));

      setRequest(guildId, request);

      return request;
    },

    /** The user saw that the request was answered. An accepted one is done then. */
    ackRequest: async (guildId: string) => {
      const request = stores.joinRequests.getState().requests[guildId];
      const id = request?.join_request_id ?? request?.id;

      if (!request || !id) {
        return;
      }

      setRequest(guildId, { ...request, last_seen: new Date().toISOString() });

      // It's shown once more if that fails.
      await rest.post(Routes.members.ackJoinRequest(guildId, id)).catch(() => undefined);
    },

    /** Gets the names and icons of the servers that the user asked to join. */
    loadRequestedGuilds: () => {
      loadingGuilds ??= rest
        .get<GuildSummary[]>(Routes.me.joinRequestGuilds)
        .then((guilds) => dispatcher.dispatch('JOIN_REQUEST_GUILDS_LOADED', { guilds }))
        .finally(() => {
          loadingGuilds = undefined;
        });

      return loadingGuilds;
    },

    loadWelcomeScreen: createLoader<APIGuildWelcomeScreen>(context, {
      get: (guildId) => stores.welcomeScreens.getState().screens[guildId],
      set: (guildId, screen) => dispatcher.dispatch('WELCOME_SCREEN_CHANGE', { guildId, screen }),
      request: (guildId) => rest.get(Routes.guilds.welcomeScreen(guildId)),
    }),

    markWelcomeScreenSeen: (guildId: string) => dispatcher.dispatch('WELCOME_SCREEN_SEEN', { guildId }),

    /** What others see of a server, like its tag and how many are online. */
    loadProfile: createLoader<GuildProfile>(context, {
      get: (guildId) => stores.guildProfiles.getState().profiles[guildId],
      set: (guildId, profile) => dispatcher.dispatch('GUILD_PROFILE_CHANGE', { guildId, profile }),
      request: (guildId) => rest.get(Routes.guilds.profile(guildId)),
      maxAge: MINUTE,
    }),
  };
};
