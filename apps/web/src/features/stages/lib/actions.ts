import { addToOverwrite, createStageModeratorOverwrites, findOverwrite } from '@/features/channels/lib/permissions';
import type { MemberOrRole } from '@/shared/components/AudienceModal';
import type { ChannelSummary } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';

export const addStageModerators = async (channel: ChannelSummary, moderators: MemberOrRole[]) => {
  for (const overwrite of createStageModeratorOverwrites(moderators)) {
    await client.channels.setOverwrite(channel.id, addToOverwrite(overwrite, findOverwrite(channel, overwrite.id)));
  }
};
