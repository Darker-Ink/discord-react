import { ChannelType, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { isGivenByChannel } from '@/features/channel-settings/pages/permissions/lib/ownAccess';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';

/** They don't do anything in stages. */
const NOT_IN_STAGES: bigint[] = [Permissions.Speak, Permissions.RequestToSpeak, Permissions.UseVAD];

/** Says why the user can't change a permission, or false when they can. */
export const useOverwriteLock = () => {
  const { channel, guild } = useOpenChannel();

  // Only to look again when the permissions change.
  usePermissions(channel.id);

  const canAll =
    client.permissions.canInGuild(guild.id, Permissions.Administrator) ||
    isGivenByChannel(channel, Permissions.ManageRoles);

  return (permission: bigint) => {
    if (channel.type === ChannelType.GuildStageVoice && NOT_IN_STAGES.includes(permission)) {
      return intl.string(t.STAGE_CHANNEL_CANNOT_OVERWRITE_PERMISSION);
    }

    const canChange =
      canAll || (permission !== Permissions.ManageRoles && client.permissions.canInGuild(guild.id, permission));

    return !canChange && intl.string(t.HELP_MISSING_PERMISSION);
  };
};
