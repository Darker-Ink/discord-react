import type { Channel } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

/** Goes to the screen of a call, where this is the large tile. */
export const openCall = ({ id, guild_id: guildId }: Channel, focusedId?: string) => {
  navigate(getChannelPath(guildId, id));

  if (focusedId) {
    client.voice.setFocus(id, focusedId);
  }
};
