import { intl, t } from '@discord/i18n';
import { closeAllModals, showToast } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import type { Destination } from '@/features/message-modals/lib/destinations';
import { getDestinationChannelId } from '@/features/message-modals/lib/forward';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

export const getProfileLink = (userId: string) => `https://discord.com/users/${userId}`;

const openChannel = (channelId: string) => {
  const channel = client.stores.channels.getState().channels[channelId];

  navigate(getChannelPath(channel?.guild_id, channelId));
  closeAllModals();
};

/** Sends the link to every destination, and goes there when it's only one. `onReady` is called before it's sent. */
export const sendProfile = async (
  userId: string,
  destinations: Destination[],
  comment: string,
  onReady: () => unknown,
) => {
  const channelIds = await Promise.all(
    destinations.map((destination) => getDestinationChannelId(destination).catch(() => null)),
  );

  const found = channelIds.filter((id) => id !== null);

  if (found.length === 0) {
    return;
  }

  void onReady();

  try {
    const content = comment ? `${getProfileLink(userId)}\n\n${comment}` : getProfileLink(userId);

    for (const channelId of found) {
      const { error } = await client.messages.send(channelId, { content });

      if (error) {
        throw error;
      }
    }

    showToast({ text: intl.string(t.MESSAGE_FORWARD_SUCCESS), variant: 'success' });

    if (destinations.length === 1) {
      openChannel(found[0]);
    }
  } catch {
    showToast({ text: intl.string(t.GENERIC_ERROR_TITLE), variant: 'critical' });
  }
};
