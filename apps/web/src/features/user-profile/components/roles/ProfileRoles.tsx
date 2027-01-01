import type { UserProfileRolesProps } from 'discord-mana';
import { useGuild, useMember } from '@/shared/hooks/useEntities';
import { MemberRoles } from './MemberRoles';

/** The roles on a profile, which are always the newest ones. */
export const ProfileRoles = ({ user, guild: { id: guildId }, isCollapsible }: UserProfileRolesProps) => {
  const guild = useGuild(guildId);
  const member = useMember(guildId, user.id);

  return guild && member && <MemberRoles guild={guild} member={member} isCollapsible={isCollapsible} />;
};
