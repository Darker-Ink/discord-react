import { omit } from '@core/lib';
import type { StageInstance } from '@core/types';
import { createEventStore } from './createEventStore';

export interface StageInstancesState {
  /** Stages that are live, by channel id. */
  stageInstances: Record<string, StageInstance>;
}

const keyByChannel = (instances: StageInstance[]) => {
  return Object.fromEntries(instances.map((instance) => [instance.channel_id, instance]));
};

const withoutGuild = (instances: Record<string, StageInstance>, guildId: string) => {
  return keyByChannel(Object.values(instances).filter((instance) => instance.guild_id !== guildId));
};

const setInstance = ({ stageInstances }: StageInstancesState, instance: StageInstance) => ({
  stageInstances: { ...stageInstances, [instance.channel_id]: instance },
});

const removeChannel = (state: StageInstancesState, channelId: string) => {
  return channelId in state.stageInstances ? { stageInstances: omit(state.stageInstances, channelId) } : state;
};

export const createStageInstancesStore = createEventStore<StageInstancesState>({
  initialState: { stageInstances: {} },
  handlers: {
    READY: (_state, { guilds }) => ({
      stageInstances: keyByChannel(guilds.flatMap(({ stageInstances }) => stageInstances)),
    }),

    GUILD_CREATE: ({ stageInstances }, { guild, stageInstances: added }) => ({
      stageInstances: { ...withoutGuild(stageInstances, guild.id), ...keyByChannel(added) },
    }),

    GUILD_DELETE: ({ stageInstances }, { id }) => ({ stageInstances: withoutGuild(stageInstances, id) }),

    STAGE_INSTANCE_CREATE: setInstance,
    STAGE_INSTANCE_UPDATE: setInstance,
    STAGE_INSTANCE_DELETE: (state, { channel_id: channelId }) => removeChannel(state, channelId),
    CHANNEL_DELETE: (state, { id }) => removeChannel(state, id),
    LOGOUT: () => ({ stageInstances: {} }),
  },
});
