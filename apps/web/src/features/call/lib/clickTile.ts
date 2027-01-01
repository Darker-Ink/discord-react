import { getJoinProblem, parseStreamKey, type Channel } from '@discord/core';
import type { MouseEvent } from 'react';
import { client } from '@/shared/lib/client';
import type { TileParticipant } from './types';

/** Watches a stream, joining the channel for it, and makes a tile large or small again. */
export const clickTile = (channel: Channel, participant: TileParticipant, event: MouseEvent<HTMLElement>) => {
  const { id, kind } = participant;
  const isInCall = client.stores.ownVoice.getState().channelId === channel.id;
  const { focusedId } = client.stores.callParticipants.getState().calls[channel.id] ?? {};

  if (kind === 'stream' && getJoinProblem(client.stores, client.permissions, channel) === null) {
    if (!isInCall) {
      client.voice.join(channel.guild_id ?? null, channel.id);
    }

    if (!participant.isOpen) {
      client.streams.watch(parseStreamKey(id), { isAdded: event.shiftKey });
    }
  }

  if (isInCall) {
    client.voice.setFocus(channel.id, focusedId === id ? null : id);
  }
};
