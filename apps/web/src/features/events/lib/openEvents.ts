import { Permissions } from '@discord/core';
import { eventModals } from '@/features/events/modals';
import { client } from '@/shared/lib/client';
import { canInGuild, getChannel, getGuild, getPerson } from '@/shared/lib/guildData';
import { canManageEvent, getEventFormData } from './eventFormData';
import type { ScheduledEvent } from './types';

export const openEvents = (guildId: string) => {
  const guild = getGuild(guildId);

  if (guild) {
    void eventModals.serverEvents.open({ guild });
  }
};

export const openCreateEvent = (guildId: string) => {
  const guild = getGuild(guildId);

  if (guild) {
    void eventModals.create.open({
      ...getEventFormData(guild),
      creator: getPerson(client.stores.currentUser.getState().user?.id, guildId),
    });
  }
};

const getEventDetails = (event: ScheduledEvent) => {
  const guild = getGuild(event.guild_id);

  if (!guild) {
    return null;
  }

  const channel = getChannel(event.channel_id);
  const userId = client.stores.currentUser.getState().user?.id ?? '';

  return {
    ...getEventFormData(guild),
    event,
    channel,
    creator: getPerson(event.creator_id, guild.id),
    canManage: canManageEvent(guild, event, channel, userId),
    canConnect: !channel || canInGuild(guild, Permissions.Connect, channel),
  };
};

/** Whether the user can start, change and end it. */
export const canManage = (event: ScheduledEvent) => getEventDetails(event)?.canManage ?? false;

export const openEventDetails = (event: ScheduledEvent) => {
  const details = getEventDetails(event);

  if (details) {
    void eventModals.details.open({ details, occurrenceId: null });
  }
};

/** Asks whether to start it. */
export const openStartEvent = (event: ScheduledEvent) => {
  const details = getEventDetails(event);

  if (details) {
    void eventModals.start.open(details);
  }
};
