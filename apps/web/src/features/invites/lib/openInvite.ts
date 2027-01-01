import { isCategory, isThread, Permissions, type Guild } from '@discord/core';
import { inviteModals } from '@/features/invites/modals';
import { canInGuild, describeOwnMember, getChannel, getGuild, getGuildChannels } from '@/shared/lib/guildData';
import { getOpenChannelId } from '@/shared/lib/routes';
import { getSuggestions } from './getSuggestions';
import type { InviteTarget } from './inviteText';

/** The open channel, or the first one that people can be invited to. */
const getDefaultChannel = (guild: Guild) => {
  const open = getChannel(getOpenChannelId());
  const channel = open && isThread(open) ? getChannel(open.parent_id) : open;

  if (channel?.guild_id === guild.id && canInGuild(guild, Permissions.ViewChannel, channel)) {
    return channel;
  }

  return getGuildChannels(guild.id).find(
    (candidate) => !isCategory(candidate) && canInGuild(guild, Permissions.CreateInstantInvite, candidate),
  );
};

/** Invites people to a server, or right to one of its channels or to something in it. */
export const openInvite = (guildId: string, channelId?: string, inviteTarget?: InviteTarget) => {
  const guild = getGuild(guildId);

  if (!guild) {
    return;
  }

  const target = getChannel(channelId);

  if (!guild.vanity_url_code && !canInGuild(guild, Permissions.CreateInstantInvite, target)) {
    void inviteModals.permissionRequired.open();

    return;
  }

  const channel = target ?? getDefaultChannel(guild);

  void inviteModals.invitePeople.open({
    guild,
    channel,
    member: describeOwnMember(guild, channel),
    suggestions: getSuggestions(guildId),
    target: inviteTarget,
  });
};
