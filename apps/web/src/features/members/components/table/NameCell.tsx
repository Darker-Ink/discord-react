import { getMemberDisplay, type Guild, type Member, type User } from '@discord/core';
import { NameWithRole, Text, UserGuildTag, type APIProfileUser } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getUserTag } from '@/shared/lib/names';
import styles from './NameCell.module.css';

interface NameCellProps {
  guild: Guild;
  user: User;
  member: Member;
}

/** Someone with the color and tag they have in the server. */
export const NameCell = ({ guild, user, member }: NameCellProps) => {
  const visibleUser = useVisibleUser(user as APIProfileUser);
  const { name, colorString, colorStrings } = getMemberDisplay(guild, user, member);

  return (
    <div className={styles.person}>
      <UserAvatar className={styles.avatar} user={visibleUser} />

      <div className={styles.name}>
        <Text variant="body-sm/medium">
          <span className={styles.nameLine}>
            <NameWithRole className={styles.text} name={name} colorString={colorString} colorStrings={colorStrings} />
            <UserGuildTag primaryGuild={visibleUser.primary_guild} className={styles.tag} />
          </span>
        </Text>
      </div>

      <div className={styles.text}>
        <Text variant="body-xs/normal" color="text-default" tag="span">
          {getUserTag(user)}
        </Text>
      </div>
    </div>
  );
};
