import { isForum, NewMemberActionType } from '@discord/core';
import { client } from '@/shared/lib/client';
import { getChannel, getGuild } from '@/shared/lib/guildData';
import { serverGuideModals } from '@/features/server-guide/modals';
import { hasFinishedTasks, hasServerGuide, hasStartedTasks, isNewMember } from './guideAccess';

const { currentUser, members, onboarding } = client.stores;

/** Servers where the user has been told that everything is done. */
const finishedGuildIds = new Set<string>();

const getUserId = () => currentUser.getState().user?.id ?? '';
const getOwnMember = (guildId: string) => members.getState().members[guildId]?.[getUserId()];

/** Marks what the server asks new members to do in a channel as done, if this is it. */
export const completeTask = async (guildId: string, channelId: string, type: NewMemberActionType) => {
  const member = getOwnMember(guildId);

  if (!hasServerGuide(getGuild(guildId)) || !isNewMember(member)) {
    return;
  }

  const [guide] = await Promise.all([
    client.onboarding.loadServerGuide(guildId),
    hasStartedTasks(member) && client.onboarding.loadCompletedActions(guildId),
  ]);

  const isDone = onboarding.getState().completedActions[guildId]?.[channelId];
  const task = guide?.new_member_actions.find(({ channel_id: id }) => id === channelId);

  if (!isDone && getChannel(channelId) && task?.action_type === type) {
    await client.onboarding.completeAction(guildId, channelId).catch(() => undefined);
  }
};

const completeChat = (guildId: string, channelId: string) => {
  void completeTask(guildId, channelId, NewMemberActionType.Chat);
};

/** Follows what the user does in servers they're new in. */
export const startFollowingTasks = () => {
  client.subscribe('MESSAGE_CREATE', ({ author, guild_id: guildId, channel_id: channelId }) => {
    if (!guildId || author?.id !== getUserId()) {
      return;
    }

    const parent = getChannel(getChannel(channelId)?.parent_id);

    if (parent && isForum(parent)) {
      completeChat(guildId, parent.id);
    }

    completeChat(guildId, channelId);
  });

  client.subscribe(
    'THREAD_CREATE',
    ({ newly_created: isNew, guild_id: guildId, parent_id: parentId, owner_id: ownerId }) => {
      const parent = getChannel(parentId);

      if (isNew && guildId && parent && isForum(parent) && ownerId === getUserId()) {
        completeChat(guildId, parent.id);
      }
    },
  );

  client.subscribe('GUILD_MEMBER_UPDATE', ({ guild_id: guildId, user, flags = 0 }) => {
    if (user.id !== getUserId() || finishedGuildIds.has(guildId) || !hasFinishedTasks({ flags })) {
      return;
    }

    finishedGuildIds.add(guildId);

    const taskCount = onboarding.getState().welcomes[guildId]?.value?.new_member_actions.length ?? 0;

    if (taskCount > 0) {
      void serverGuideModals.tasksDone.open({ taskCount });
    }
  });

  client.subscribe('GUILD_DELETE', ({ id }) => void finishedGuildIds.delete(id));
};
