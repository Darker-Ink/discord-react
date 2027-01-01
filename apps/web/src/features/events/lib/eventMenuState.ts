import { findEventException, getEventSchedule, isEventActive } from '@discord/core';
import { GuildScheduledEventEntityType } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';
import type { EventDetails, ScheduledEvent } from './types';

/** There can only be one event at a time in a channel. */
const isChannelBusy = ({ channel_id: channelId }: ScheduledEvent) => {
  const events = Object.values(client.stores.scheduledEvents.getState().scheduledEvents);

  return channelId !== null && events.some((event) => event.channel_id === channelId && isEventActive(event));
};

/** What can be done with an event right now. */
export const getEventMenuState = (
  { event, canManage = false }: EventDetails,
  occurrenceId: string | null,
  isInSeriesList: boolean,
) => {
  const isRunning = isEventActive(event);
  const isCanceled = !!findEventException(event, occurrenceId)?.is_canceled;
  const isInFuture = getEventSchedule(event, occurrenceId).start > new Date();

  return {
    isActive: isRunning,
    start: canManage && !isRunning && !isInSeriesList && !isChannelBusy(event),
    edit: canManage,

    /** Edit asks whether it's about one event or all of them. */
    editSeries: canManage && !!occurrenceId && !isInSeriesList,

    editOccurrence: canManage && !isCanceled && isInFuture,
    editAll: canManage && new Date(event.scheduled_start_time) > new Date(),

    /** Events outside of Discord have a button for it. */
    end: canManage && isRunning && !isInSeriesList && event.entity_type !== GuildScheduledEventEntityType.External,

    /** While the first event of a series is running, only the later ones can be canceled. */
    cancel: canManage && (!isRunning || (!!occurrenceId && isInFuture)),

    restore: canManage && isCanceled,
  };
};
