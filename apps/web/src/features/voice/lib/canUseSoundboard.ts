import { ChannelType, Permissions, type Channel } from '@discord/core';
import { getPermissions } from '@/shared/lib/getPermissions';

/** Stages and DMs with apps don't have sounds. */
export const canUseSoundboard = ({ id, type }: Channel) => {
  if (type === ChannelType.DM || type === ChannelType.GroupDM) {
    return true;
  }

  const { can } = getPermissions(id);

  return type === ChannelType.GuildVoice && can(Permissions.UseSoundboard) && can(Permissions.Speak);
};
