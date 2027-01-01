import { getUserDisplayName, type APIProfileUser, type UserProfileOtherProfile } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useMember } from '@/shared/hooks/useEntities';

interface OtherProfileOptions {
  user: APIProfileUser;

  /** The server whose profile is open. */
  guildId: string | null;

  /** The server that the profile was opened in at first. */
  originGuildId: string | null;

  onOpen: (guildId: string | null) => void;
}

/** From someone's server profile to their main one and back, when they have both. */
export const useOtherProfile = ({
  user,
  guildId,
  originGuildId,
  onOpen,
}: OtherProfileOptions): UserProfileOtherProfile | null => {
  const member = useMember(originGuildId, user.id);

  const hasServerProfile = useClientStore('profiles', ({ profiles }) => {
    return Boolean(profiles[user.id]?.[originGuildId ?? '']?.profile?.guild_member_profile);
  });

  if (!hasServerProfile) {
    return null;
  }

  const isMain = guildId !== null;

  return {
    isMain,
    name: getUserDisplayName(user, isMain ? null : member?.nick),
    onOpen: () => onOpen(isMain ? null : originGuildId),
  };
};
