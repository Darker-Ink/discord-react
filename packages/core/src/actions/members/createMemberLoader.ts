import type { ActionContext } from '@core/actions/context';
import { MINUTE, Opcode, SECOND } from '@core/constants';
import { chunk } from '@core/lib';
import type { Message, ServerHubNews } from '@core/types';

/** In one request. */
const MAX_USERS = 100;

/** Members on the screen are only asked for again when they're older. */
const MAX_AGE = 5 * MINUTE;

interface GuildRequests {
  /** For the next request. */
  wanted: Set<string>;

  /** Everyone who was asked for. Some of them aren't in the server, so it makes no sense to ask again. */
  requested: Set<string>;

  /** Discord didn't say anything about them yet. */
  unanswered: Set<string>;

  /** When someone was last asked for again. */
  refreshedAt: Map<string, number>;
}

const createRequests = (): GuildRequests => ({
  wanted: new Set(),
  requested: new Set(),
  unanswered: new Set(),
  refreshedAt: new Map(),
});

const getNewsUserIds = ({ leaderboard, music, whiteboard_busy: whiteboard }: ServerHubNews) => {
  const ids = [leaderboard?.user_id, leaderboard?.secondary_user_id, music?.user_id];

  return [...ids.flatMap((id) => id ?? []), ...(whiteboard?.sampled_user_ids ?? [])];
};

const getUserIds = ({
  author,
  mentions = [],
  webhook_id: webhookId,
  referenced_message: replied,
  guild_space_data: news,
}: Message): string[] => [
  ...(webhookId ? [] : [author.id]),
  ...mentions.map(({ id }) => id),
  ...(replied ? getUserIds(replied) : []),
  ...(news ? getNewsUserIds(news) : []),
];

/** Asks the gateway for members by id. What's asked for at the same time goes out together. */
export const createMemberLoader = ({ gateway, dispatcher, stores }: ActionContext) => {
  const guilds = new Map<string, GuildRequests>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const isKnown = (guildId: string, userId: string) => userId in (stores.members.getState().members[guildId] ?? {});

  const getRequests = (guildId: string) => {
    const requests = guilds.get(guildId) ?? createRequests();

    guilds.set(guildId, requests);

    return requests;
  };

  const flush = () => {
    timer = undefined;

    for (const [guildId, { wanted, unanswered }] of guilds) {
      for (const userIds of chunk([...wanted], MAX_USERS)) {
        userIds.forEach((id) => unanswered.add(id));
        gateway.send(Opcode.RequestGuildMembers, { guild_id: [guildId], user_ids: userIds, presences: false });
      }

      wanted.clear();
    }
  };

  const ask = (guildId: string, userIds: string[]) => {
    const { wanted, requested } = getRequests(guildId);

    for (const id of userIds) {
      wanted.add(id);
      requested.add(id);
    }

    if (wanted.size > 0) {
      timer ??= setTimeout(flush);
    }
  };

  const request = (guildId: string, userIds: string[]) => {
    const { requested } = getRequests(guildId);

    ask(
      guildId,
      userIds.filter((id) => !requested.has(id) && !isKnown(guildId, id)),
    );
  };

  const requestForMessages = (guildId: string, messages: Message[]) => {
    request(guildId, [...new Set(messages.flatMap(getUserIds))]);
  };

  const requestForChannel = (channelId: string, messages: Message[]) => {
    const guildId = stores.channels.getState().channels[channelId]?.guild_id;

    if (guildId) {
      requestForMessages(guildId, messages);
    }
  };

  /** What was on its way when the connection dropped never arrives. */
  const askAgain = () => {
    for (const [guildId, { unanswered }] of guilds) {
      ask(
        guildId,
        [...unanswered].filter((id) => !isKnown(guildId, id)),
      );
    }
  };

  dispatcher.subscribe('RESUMED', askAgain);

  dispatcher.subscribe('RATE_LIMITED', ({ opcode, retry_after: seconds }) => {
    if (opcode === Opcode.RequestGuildMembers) {
      setTimeout(askAgain, seconds * SECOND);
    }
  });

  // The members from before are gone, so they can be asked for again.
  dispatcher.subscribe('READY', () => {
    for (const { requested, refreshedAt } of guilds.values()) {
      requested.clear();
      refreshedAt.clear();
    }

    askAgain();
  });

  dispatcher.subscribe('GUILD_MEMBERS_CHUNK', ({ guild_id: guildId, members, not_found: missing = [] }) => {
    const unanswered = guilds.get(guildId)?.unanswered;

    members.forEach(({ user }) => unanswered?.delete(user?.id ?? ''));
    missing.forEach((id) => unanswered?.delete(id));
  });

  dispatcher.subscribe('MESSAGES_LOADED', ({ channelId, messages }) => requestForChannel(channelId, messages));

  dispatcher.subscribe('SEARCH_LOADED', ({ page }) => {
    for (const message of page.messages) {
      requestForChannel(message.channel_id, [message]);
    }
  });

  // Others get asked for once their messages are loaded.
  dispatcher.subscribe('MESSAGE_CREATE', (message) => {
    if (message.channel_id in stores.messages.getState().histories) {
      requestForChannel(message.channel_id, [message]);
    }
  });

  dispatcher.subscribe('GUILD_DELETE', ({ id }) => guilds.delete(id));

  dispatcher.subscribe('LOGOUT', () => {
    clearTimeout(timer);
    timer = undefined;
    guilds.clear();
  });

  return {
    /**
     * Gets members the client doesn't have, for their names and colors. They arrive in the members store. Ones that are
     * known or were asked for before are skipped.
     */
    request,

    /**
     * The same for everyone in these messages. It happens by itself for the messages of channels and for search results,
     * so this is for other places.
     */
    requestForMessages,

    /** Gets members again, because the gateway doesn't say when most of them change or leave. For long-lived lists. */
    refresh: (guildId: string, userIds: string[]) => {
      const { refreshedAt } = getRequests(guildId);
      const now = Date.now();
      const old = userIds.filter((id) => now - (refreshedAt.get(id) ?? 0) > MAX_AGE);

      old.forEach((id) => refreshedAt.set(id, now));
      ask(guildId, old);
    },
  };
};
