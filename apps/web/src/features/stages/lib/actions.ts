import type { APIOverwrite } from 'discord-api-types/v10';
import { createStageModeratorOverwrites, findOverwrite } from '@/features/channels/lib/permissions';
import type { MemberOrRole } from '@/shared/components/MemberRolePicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';

/** Keeps what they could and couldn't do already. */
const addToOverwrite = (added: APIOverwrite, existing: APIOverwrite | undefined): APIOverwrite => ({
  ...added,
  allow: String(BigInt(existing?.allow ?? 0) | BigInt(added.allow)),
  deny: String(BigInt(existing?.deny ?? 0) & ~BigInt(added.allow)),
});

export const addStageModerators = async (channel: ChannelSummary, moderators: MemberOrRole[]) => {
  for (const overwrite of createStageModeratorOverwrites(moderators)) {
    await client.channels.setOverwrite(channel.id, addToOverwrite(overwrite, findOverwrite(channel, overwrite.id)));
  }
};
