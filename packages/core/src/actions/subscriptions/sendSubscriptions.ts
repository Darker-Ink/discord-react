import { Opcode } from '@core/constants';
import type { Gateway } from '@core/gateway';
import type { GuildSubscriptions } from './createGuildSubscriptions';

/** In characters. Discord closes the connection when something it gets is too big. */
const MAX_SIZE = 15 * 1024;

export const sendSubscriptions = (gateway: Gateway, subscriptions: GuildSubscriptions) => {
  let chunk: GuildSubscriptions = {};
  let size = 0;

  const sendChunk = () => {
    if (size > 0) {
      gateway.send(Opcode.GuildSubscriptionsBulk, { subscriptions: chunk });
      chunk = {};
      size = 0;
    }
  };

  for (const [guildId, subscription] of Object.entries(subscriptions)) {
    const added = JSON.stringify([guildId, subscription]).length;

    if (size + added > MAX_SIZE) {
      sendChunk();
    }

    chunk[guildId] = subscription;
    size += added;
  }

  sendChunk();
};
