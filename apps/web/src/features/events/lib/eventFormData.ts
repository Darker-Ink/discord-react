import { isCategory, isVocal, Permissions, type Channel, type Guild } from '@discord-react/core';
import { canInGuild, getGuildChannels } from '@/shared/lib/guildData';
import type { EventFormData, ScheduledEvent } from './types';

const { Connect, CreateEvents, CreateInstantInvite, ManageEvents, ViewChannel } = Permissions;

export const canCreateEvents = (guild: Guild, channel?: Channel) => {
  return canInGuild(guild, CreateEvents, channel) || canInGuild(guild, ManageEvents, channel);
};

/** The people who made an event can manage it too. */
export const canManageEvent = (guild: Guild, event: ScheduledEvent, channel: Channel | undefined, userId: string) => {
  const isOwn = event.creator_id === userId && canInGuild(guild, CreateEvents, channel);

  return isOwn || canInGuild(guild, ManageEvents, channel);
};

/** Where the user can create events in a server. */
export const getEventFormData = (guild: Guild): EventFormData => {
  const channels = getGuildChannels(guild.id);

  const canUse = (channel: Channel) => {
    return isVocal(channel) && canInGuild(guild, ViewChannel | Connect, channel) && canCreateEvents(guild, channel);
  };

  return {
    guild,
    channels: channels.filter(canUse),
    canCreateExternal: canCreateEvents(guild),
    inviteChannelId: channels.find((channel) => !isCategory(channel) && canInGuild(guild, CreateInstantInvite, channel))
      ?.id,
  };
};
