import { getMemberDisplay, type Guild, type Member, type User } from '@discord/core';
import { Clickable, NameWithRole, Text, UserGuildTag, type APIProfileUser } from 'discord-mana';
import type { MouseEvent } from 'react';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import styles from './NameCell.module.css';

interface NameCellProps {
  user: User;

  /** They have a name and a color there. */
  guild?: Guild;

  member?: Member;

  onOpen?: (event: MouseEvent<HTMLElement>) => void;
}

/** Someone with the color and tag they have in the server. */
export const NameCell = ({ guild, user, member, onOpen }: NameCellProps) => {
  const visibleUser = useVisibleUser(user as APIProfileUser);

  const { name, colorString, colorStrings } =
    guild && member
      ? getMemberDisplay(guild, user, member)
      : { name: getDisplayName(user), colorString: undefined, colorStrings: undefined };

  return (
    <div className={styles.person}>
      <Clickable className={styles.avatar} onClick={onOpen}>
        <UserAvatar user={visibleUser} />
      </Clickable>

      <div className={styles.name}>
        <Text variant="body-sm/medium">
          <Clickable tag="span" className={styles.nameLine} onClick={onOpen}>
            <NameWithRole className={styles.text} name={name} colorString={colorString} colorStrings={colorStrings} />
            <UserGuildTag primaryGuild={visibleUser.primary_guild} className={styles.tag} />
          </Clickable>
        </Text>
      </div>

      <div className={styles.text}>
        <Text variant="body-xs/normal" color="text-default" tag="span">
          <Clickable tag="span" onClick={onOpen}>
            {getUserTag(user)}
          </Clickable>
        </Text>
      </div>
    </div>
  );
};
