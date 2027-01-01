import type { Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The DM or group whose call the user is in, then the ones with unread messages, newest first. */
export const useUnreadPrivateChannels = (): Channel[] => {
  const ids = useClientStore('privateChannels', ({ unreadIds }) => unreadIds);

  const callId = useClientStore('ownVoice', ({ guildId, channelId }) => (guildId === null ? channelId : null));
  const shown = callId === null ? ids : [callId, ...ids.filter((id) => id !== callId)];

  return useClientStore('channels', ({ channels }) => shown.flatMap((id) => channels[id] ?? []));
};
