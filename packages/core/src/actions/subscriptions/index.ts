import type { ActionContext } from '@core/actions/context';
import { ChannelType } from '@core/constants';
import { isThread } from '@core/lib';
import { FIRST_ROWS, type RowRange } from '@core/memberLists';
import { createGuildSubscriptions, type GuildSubscriptions } from './createGuildSubscriptions';
import { sendSubscriptions } from './sendSubscriptions';
import { watchLists } from './watchLists';

/** What the gateway only sends for servers that ask for it. */
export const createSubscriptionActions = (context: ActionContext) => {
  const { gateway, dispatcher, stores } = context;

  /** Null outside of servers. */
  let openGuildId: string | null = null;

  let openChannelId: string | null = null;

  const isKnown = (guildId: string) => {
    const { guilds, unavailableIds } = stores.guilds.getState();

    return guildId in guilds || unavailableIds.includes(guildId);
  };

  const send = (subscriptions: GuildSubscriptions) => {
    sendSubscriptions(gateway, Object.fromEntries(Object.entries(subscriptions).filter(([id]) => isKnown(id))));
  };

  const subscriptions = createGuildSubscriptions(send);

  watchLists(context, {
    getRanges: (guildId) => subscriptions.describe(guildId).channels,
    reload: subscriptions.repeatRanges,
  });

  const describeAll = (guildIds: string[]) => {
    return Object.fromEntries(guildIds.map((id) => [id, subscriptions.describe(id)]));
  };

  /** Everything but the open server and the one of the voice channel that the user is in. */
  const getOtherGuildIds = () => {
    const { guildId: voiceGuildId } = stores.ownVoice.getState();

    return subscriptions.guildIds().filter((id) => id !== openGuildId && id !== voiceGuildId);
  };

  const reopen = () => {
    if (openGuildId && openGuildId in stores.guilds.getState().guilds) {
      subscriptions.addFeatures(openGuildId);
    }
  };

  /** The gateway forgot everything, or may have. */
  const sendAll = () => {
    reopen();
    send(describeAll(subscriptions.guildIds()));
  };

  dispatcher.subscribe('READY', () => {
    getOtherGuildIds().forEach((id) => subscriptions.forget(id));
    sendAll();
  });

  dispatcher.subscribe('RESUMED', sendAll);

  dispatcher.subscribe('CONNECTION_STATE_CHANGE', ({ state }) => {
    if (state === 'reconnecting') {
      getOtherGuildIds().forEach((id) => subscriptions.forget(id, { keepsThreads: true }));
    }
  });

  /** Other servers that were open before keep sending until the user goes away for a while. */
  dispatcher.subscribe('IDLE_CHANGE', ({ idleSince }) => {
    if (idleSince !== null) {
      const guildIds = getOtherGuildIds();

      guildIds.forEach((id) => subscriptions.forget(id, { keepsThreads: true }));
      send(describeAll(guildIds));
    }
  });

  dispatcher.subscribe('GUILD_CREATE', ({ guild }) => {
    if (guild.id === openGuildId) {
      reopen();
    }
  });

  dispatcher.subscribe('GUILD_DELETE', ({ id }) => subscriptions.forget(id));
  dispatcher.subscribe('LOGOUT', subscriptions.reset);

  dispatcher.subscribe('THREAD_UPDATE', ({ id, guild_id: guildId = '', thread_metadata: metadata }) => {
    if (metadata?.archived) {
      subscriptions.removeThreadList(guildId, id);
    } else if (id === openChannelId) {
      subscriptions.addThreadList(guildId, id);
    }
  });

  dispatcher.subscribe('THREAD_DELETE', ({ id, guild_id: guildId = '' }) => {
    subscriptions.removeThreadList(guildId, id);
  });

  return {
    /** Call it when a server or one of its channels is opened, and with null when the user leaves the servers. */
    openGuild: (guildId: string | null, channelId: string | null = null) => {
      openGuildId = guildId;
      openChannelId = channelId;
      reopen();
    },

    /** Gets typing, activities and threads of a server that isn't open, like for the inbox or before opening it. */
    followGuild: (guildId: string) => subscriptions.addFeatures(guildId),

    /**
     * Loads rows of the channel's member list, see `getMemberListRanges`, and keeps them up to date. They replace the
     * ones from before. The lists of the last few channels stay up to date too, so there's nothing to call when it's
     * hidden. Threads have their own list, which comes as a whole.
     */
    showMembers: (channelId: string, ranges: RowRange[] = FIRST_ROWS) => {
      const channel = stores.channels.getState().channels[channelId];

      if (!channel?.guild_id) {
        return;
      }

      if (!isThread(channel)) {
        subscriptions.setRanges(channel.guild_id, channelId, ranges);
      } else if (channel.type === ChannelType.AnnouncementThread) {
        subscriptions.setRanges(channel.guild_id, channel.parent_id ?? '', ranges);
      } else if (!channel.thread_metadata?.archived) {
        subscriptions.addThreadList(channel.guild_id, channelId);
      }
    },

    /**
     * Keeps the presence and the member of these people up to date while they're on the screen. The gateway only does
     * that by itself for friends, and for rows of member lists. Returns the function that stops it.
     */
    watchMembers: (guildId: string, userIds: string[]) => {
      const ownId = stores.currentUser.getState().user?.id;

      return subscriptions.watchMembers(
        guildId,
        userIds.filter((id) => id !== ownId),
      );
    },

    /** Gets every change of a server's members, for the page with all of them. Returns the function that stops it. */
    watchMemberUpdates: subscriptions.watchMemberUpdates,
  };
};
