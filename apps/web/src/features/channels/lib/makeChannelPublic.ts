import { client } from '@/shared/lib/client';
import type { ChannelSummary } from '@/shared/lib/channels';
import { findOverwrite, getAccessPermissions } from './permissions';

/** Gives @everyone back what keeps a channel private, so that the server's own permissions count again. */
export const makeChannelPublic = async (channel: ChannelSummary) => {
  const overwrite = channel.guild_id && findOverwrite(channel, channel.guild_id);

  if (!overwrite) {
    return;
  }

  const access = getAccessPermissions(channel.type);

  await client.channels.setOverwrite(channel.id, {
    ...overwrite,
    allow: String(BigInt(overwrite.allow) & ~access),
    deny: String(BigInt(overwrite.deny) & ~access),
  });
};
