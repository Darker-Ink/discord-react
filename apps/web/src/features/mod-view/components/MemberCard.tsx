import type { Guild, Member, User } from '@discord/core';
import type { StatusType } from 'discord-mana';
import { PersonHeader } from '@/shared/components/PersonHeader';
import { usePresence } from '@/shared/hooks/usePresence';
import { MemberActions } from './MemberActions';
import styles from './MemberCard.module.css';

interface MemberCardProps {
  guild: Guild;
  user: User;
  member: Member | undefined;
  onClose: () => void;
}

/** Who it is, and what moderators can do about them. */
export const MemberCard = ({ guild, user, member, onClose }: MemberCardProps) => {
  const status = usePresence(user.id, guild.id)?.status ?? 'offline';

  return (
    <div className={styles.card}>
      <PersonHeader
        className={styles.person}
        user={user}
        member={member}
        guildId={guild.id}
        status={status as StatusType}
        onClose={onClose}
      />

      <MemberActions guildId={guild.id} user={user} member={member} onClose={onClose} />
    </div>
  );
};
