import type { User } from '@discord-react/core';
import { AvatarSizes, createResolver, getMessageAuthor, NameWithRole } from 'discord-mana';
import { useEffect } from 'react';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useMember } from '@/shared/hooks/useEntities';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { client } from '@/shared/lib/client';
import styles from './Person.module.css';

interface PersonProps {
  user: User;
  guildId: string;

  /** Between the avatar and the name. */
  label?: string;
}

/** Someone's avatar and name, in the color of their role. */
export const Person = ({ user, guildId, label }: PersonProps) => {
  const resolver = createResolver(useResolvers(guildId), null);
  const { nick, colorString } = getMessageAuthor(user, resolver, useMember(guildId, user.id));

  useEffect(() => client.guilds.requestMembers(guildId, [user.id]), [guildId, user.id]);

  return (
    <>
      <UserAvatar className={styles.avatar} user={useVisibleUser(user)} size={AvatarSizes.SIZE_16} />
      {label && <span className={styles.label}>{label}</span>}
      <NameWithRole className={styles.name} name={nick} colorString={colorString} />
    </>
  );
};
