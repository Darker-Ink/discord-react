import type { ActionContext } from '@core/actions/context';
import type { MessageActions } from '@core/actions/messages';
import type { ModerationActions } from '@core/actions/moderation';
import type { PrivateChannelActions } from '@core/actions/privateChannels';
import type { ThreadActions } from '@core/actions/threads';
import { getBuiltInMessage, type BuiltInName, type BuiltInValues } from '@core/commands';
import { ME, Permissions } from '@core/constants';
import { ClientError } from '@core/lib';

export interface BuiltInTools {
  messages: MessageActions;
  moderation: ModerationActions;
  privateChannels: PrivateChannelActions;
  threads: ThreadActions;
}

const toText = (value: BuiltInValues[string]) => (value === undefined ? undefined : String(value) || undefined);

/** Runs the commands of Discord's own client. */
export const createBuiltInRunner = (
  { stores, permissions }: ActionContext,
  { messages, moderation, privateChannels, threads }: BuiltInTools,
) => {
  const getGuildId = (channelId: string) => {
    const guildId = stores.channels.getState().channels[channelId]?.guild_id;

    if (!guildId) {
      throw new ClientError('This command only works in servers');
    }

    return guildId;
  };

  /** Gives the server, if the user can do this to the member. */
  const getGuildToModerate = (channelId: string, permission: bigint, userId: string) => {
    const guildId = getGuildId(channelId);

    if (!permissions.canManageUser(guildId, permission, userId)) {
      throw new ClientError("You don't have permission to do that to this member");
    }

    return guildId;
  };

  const runAction = async (channelId: string, name: BuiltInName, values: BuiltInValues): Promise<unknown> => {
    const userId = String(values.user ?? '');
    const content = String(values.message ?? '');
    const reason = toText(values.reason);

    switch (name) {
      case 'leave':
        return privateChannels.close(channelId, { isSilent: values.silent === true });

      case 'nick':
        return moderation.updateMember(getGuildId(channelId), ME, { nick: String(values.new_nick ?? '') });

      case 'thread':
        return messages.send(await threads.create(channelId, { name: String(values.name) }), { content });

      case 'msg':
        return messages.send(await privateChannels.open(userId), { content });

      case 'kick':
        return moderation.kick(getGuildToModerate(channelId, Permissions.KickMembers, userId), userId, reason);

      case 'ban':
        return moderation.ban(getGuildToModerate(channelId, Permissions.BanMembers, userId), userId, {
          deleteMessageSeconds: Number(values.delete_messages),
          reason,
        });

      case 'timeout':
        return moderation.timeOut(
          getGuildToModerate(channelId, Permissions.ModerateMembers, userId),
          userId,
          Number(values.duration),
          reason,
        );

      default:
        return undefined;
    }
  };

  /** Rejects when it doesn't work. A message that isn't sent turns red in its channel, like any other. */
  return async (channelId: string, name: BuiltInName, values: BuiltInValues = {}) => {
    const message = getBuiltInMessage(name, values);

    await (message ? messages.send(channelId, message) : runAction(channelId, name, values));
  };
};
