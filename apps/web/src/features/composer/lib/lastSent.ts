import { omit, type Channel, type Message } from '@discord-react/core';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';

/** Channel id to when the user sent something there, for slow mode. */
export const lastSentStore = createStore<Record<string, number>>(() => ({}));

/** When the next message can be sent. In the past when there's nothing to wait for. */
export const getCooldownEnd = ({ id, rate_limit_per_user: seconds = 0 }: Channel) => {
  return (lastSentStore.getState()[id] ?? 0) + seconds * 1000;
};

const track = ({ channel_id: channelId, author, timestamp, sendState }: Message) => {
  if (author.id !== client.stores.currentUser.getState().user?.id || sendState === 'failed') {
    return;
  }

  lastSentStore.setState((times) => ({
    [channelId]: Math.max(times[channelId] ?? 0, Date.parse(timestamp)),
  }));
};

client.subscribe('MESSAGE_SEND_START', track);
client.subscribe('MESSAGE_CREATE', track);
client.subscribe('MESSAGES_LOADED', ({ messages }) => messages.forEach(track));

client.subscribe('MESSAGE_SEND_FAILED', ({ channelId }) => {
  lastSentStore.setState((times) => omit(times, channelId), true);
});

clearOnLogout(lastSentStore);
