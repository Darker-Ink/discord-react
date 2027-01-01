import { isStageModerator, isStageSpeaker, Permissions, type Channel } from '@discord/core';
import { stageModals } from '@/features/stages/modals';
import { getPermissions } from '@/shared/lib/getPermissions';
import { client } from '@/shared/lib/client';

/** Nothing else on the screen says that it didn't work, and Discord doesn't either. */
export const run = (request: Promise<unknown>) => void request.catch(() => undefined);

/** Joins the stage if needed, makes it live and goes on it. */
export const startStage = async (channelId: string, topic: string, notifyEveryone: boolean) => {
  const channel = client.stores.channels.getState().channels[channelId];

  if (client.stores.ownVoice.getState().channelId !== channelId) {
    client.voice.join(channel?.guild_id ?? null, channelId);
  }

  await client.stages.start(channelId, { topic, notifyEveryone });

  if (channel?.guild_id) {
    run(client.stages.speak(channel.guild_id, channelId, { silent: true }));
  }
};

/** Whether nobody could end the stage after the user is gone. */
const isLastModerator = (channel: Channel) => {
  const { stageInstances, guilds, members, voiceParticipants, ownVoice } = client.stores;
  const { guild_id: guildId = '' } = channel;
  const guild = guilds.getState().guilds[guildId];
  const ownId = ownVoice.getState().userId ?? '';
  const people = voiceParticipants.getState().participants[guildId]?.[channel.id] ?? [];
  const own = people.find(({ state }) => state.user_id === ownId);

  if (!guild || !own || !isStageSpeaker(own.state) || !stageInstances.getState().stageInstances[channel.id]) {
    return false;
  }

  const isModerator = (userId: string) => {
    return isStageModerator(guild, channel, members.getState().members[guildId]?.[userId], userId);
  };

  return (
    isModerator(ownId) &&
    !people.some(({ state }) => state.user_id !== ownId && isStageSpeaker(state) && isModerator(state.user_id))
  );
};

/** Leaves a stage. The last moderator is asked whether to end it. */
export const leaveStage = (channel: Channel) => {
  if (isLastModerator(channel)) {
    void stageModals.endStageOnLeave.open({ channelId: channel.id, onLeave: () => client.voice.leave() });
  } else {
    client.voice.leave();
  }
};

/** Opens the modal to start a stage, or to change what it's about. */
export const openTopic = ({ id, guild_id: guildId = '' }: Channel) => {
  const topic = client.stores.stageInstances.getState().stageInstances[id]?.topic;
  const guild = client.stores.guilds.getState().guilds[guildId];

  void stageModals.topic.open({
    channelId: id,
    topic,
    canNotify: getPermissions(id).can(Permissions.MentionEveryone),
    memberCount: guild?.member_count,
  });
};
