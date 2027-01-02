import type { Channel } from '@discord/core';
import { eventModals } from '@/features/events/modals';
import { client } from '@/shared/lib/client';
import { findActiveEvent } from './findActiveEvent';
import { canManage } from './openEvents';

const isAlone = (channel: Channel) => {
  const { participants } = client.stores.voiceParticipants.getState();

  return (participants[channel.guild_id ?? '']?.[channel.id] ?? []).length < 2;
};

/** Leaves a voice channel. Whoever is left alone in an event of theirs is asked whether to end it. */
export const leaveEventChannel = (channel: Channel) => {
  const event = findActiveEvent(client.stores.scheduledEvents.getState().scheduledEvents, channel.id);
  const leave = () => client.voice.leave();

  if (event && isAlone(channel) && canManage(event)) {
    void eventModals.endOnLeave.open({ event, onLeave: leave });
  } else {
    leave();
  }
};
