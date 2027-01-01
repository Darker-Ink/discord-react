import { omit } from '@core/lib';
import type { ActivityInstance } from '@core/types';
import { createEventStore } from './createEventStore';

export interface ActivityInstancesState {
  /** The apps that people use together right now, by channel id. */
  activityInstances: Record<string, ActivityInstance[]>;
}

const groupByChannel = (instances: ActivityInstance[]): Record<string, ActivityInstance[]> => {
  const inUse = instances.filter(({ participants }) => participants.length > 0);

  return Object.fromEntries(Map.groupBy(inUse, ({ location }) => location.channel_id));
};

const withoutGuild = ({ activityInstances }: ActivityInstancesState, guildId: string) => {
  const isElsewhere = ({ location }: ActivityInstance) => location.guild_id !== guildId;

  return Object.fromEntries(
    Object.entries(activityInstances).filter(([_channelId, instances]) => instances.every(isElsewhere)),
  );
};

/** The app that someone uses in a channel, from the channel's instances. */
export const findActivityInstance = (instances: ActivityInstance[] | undefined, userId: string) => {
  return instances?.find(({ participants }) => participants.some((participant) => participant.user_id === userId));
};

export const createActivityInstancesStore = createEventStore<ActivityInstancesState>({
  initialState: { activityInstances: {} },
  handlers: {
    READY_SUPPLEMENTAL: (_state, { activityInstances }) => ({
      activityInstances: groupByChannel(Object.values(activityInstances).flat()),
    }),

    GUILD_CREATE: (state, { guild, activityInstances }) => ({
      activityInstances: { ...withoutGuild(state, guild.id), ...groupByChannel(activityInstances) },
    }),

    GUILD_DELETE: (state, { id }) => ({ activityInstances: withoutGuild(state, id) }),

    EMBEDDED_ACTIVITY_UPDATE_V2: ({ activityInstances }, instance) => {
      const { channel_id: channelId } = instance.location;

      // A channel has one of each app. It's another instance when it's launched again.
      const others = (activityInstances[channelId] ?? []).filter(
        ({ application_id: id }) => id !== instance.application_id,
      );

      return {
        activityInstances: { ...omit(activityInstances, channelId), ...groupByChannel([...others, instance]) },
      };
    },

    CHANNEL_DELETE: ({ activityInstances }, { id }) => {
      return { activityInstances: id in activityInstances ? omit(activityInstances, id) : activityInstances };
    },

    LOGOUT: () => ({ activityInstances: {} }),
  },
});
