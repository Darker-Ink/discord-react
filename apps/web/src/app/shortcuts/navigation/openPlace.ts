import { hasAnyModalOpen } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { getLastChannel } from '@/shared/lib/lastChannels';
import { getChannelPath } from '@/shared/lib/routes';

/** Where the user can't go while a modal is open, because they wouldn't see it. */
export const openPath = (path: string) => {
  if (!hasAnyModalOpen()) {
    navigate(path);
  }
};

/** A server, or the direct messages for null, with the channel that was open there last. */
export const openPlace = (guildId: string | null) => {
  const lastId = getLastChannel(guildId);

  // Servers open another one when it's gone since then.
  const isThere = guildId !== null || (lastId && client.stores.channels.getState().channels[lastId]);

  openPath(getChannelPath(guildId, isThere ? lastId : null));
};
