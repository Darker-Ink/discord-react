import { MemberFlags } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useGuild, useMember } from '@/shared/hooks/useEntities';

/** What AutoMod hides of the user in a server. `isOwnProfile` is for the profile that they have only there. */
export const useQuarantineErrors = (userId: string, guildId: string | null, isOwnProfile: boolean) => {
  const guild = useGuild(guildId);
  const flags = useMember(guildId, userId)?.flags ?? 0;
  const hasBadName = Boolean(flags & MemberFlags.AutomodQuarantinedUsernameOrGuildNickname);
  const hasBadBio = Boolean(flags & MemberFlags.AutomodQuarantinedBio);

  if (!guild) {
    return {};
  }

  const nameError = isOwnProfile
    ? intl.string(t.GUILD_AUTOMOD_PROFILE_ERROR_QUARANTINE_USERNAME)
    : intl.formatToPlainString(t.GUILD_AUTOMOD_PROFILE_ERROR_QUARANTINE_USERNAME_IN_GUILD, { guildName: guild.name });

  return {
    name: hasBadName ? nameError : undefined,
    bio: hasBadBio ? intl.string(t.GUILD_AUTOMOD_PROFILE_ERROR_QUARANTINE_BIO) : undefined,
  };
};
