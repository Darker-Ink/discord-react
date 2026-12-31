import { groupChannels, isThread, Permissions, type Guild } from '@discord-react/core';
import type { APIExtendedInvite } from 'discord-api-types/v10';
import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';
import { sendInviteToUser } from './actions';
import { getInviteUrl } from './inviteText';

/** The first channel, from the top, that the user can invite people to. */
const findInviteChannel = (guild: Guild) => {
  const all = Object.values(client.stores.channels.getState().channels);
  const channels = all.filter((channel) => channel.guild_id === guild.id && !isThread(channel));
  const needed = Permissions.ViewChannel | Permissions.CreateInstantInvite;

  return groupChannels(channels)
    .flatMap((group) => group.channels)
    .find((channel) => client.permissions.canInChannel(channel.id, needed));
};

const getCode = async (guild: Guild) => {
  const channel = findInviteChannel(guild);

  if (!channel) {
    return guild.vanity_url_code;
  }

  const invite = await request<APIExtendedInvite>('POST', `/channels/${channel.id}/invites`, {
    body: { max_uses: 1, unique: true },
  });

  return invite.code;
};

/** Sends someone an invite that only works once. */
export const inviteUserToGuild = async (guild: Guild, userId: string) => {
  try {
    const code = await getCode(guild);

    if (code) {
      await sendInviteToUser(userId, getInviteUrl(code));
    }
  } catch {
    showToast({ text: 'Something went wrong! Please try again later.', variant: 'critical' });
  }
};
