import type { User } from '@discord-react/core';
import { intl, type t } from '@discord-react/intl';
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

  /** With the name in it. Without one it's only the name. */
  text?: typeof t.THREAD_BROWSER_STARTED_BY;
}

/** Someone's avatar and name, in the color of their role. */
export const Person = ({ user, guildId, text }: PersonProps) => {
  const resolver = createResolver(useResolvers(guildId), null);
  const { nick, colorString } = getMessageAuthor(user, resolver, useMember(guildId, user.id));

  const renderName = (key?: string) => (
    <NameWithRole key={key} className={styles.name} name={nick} colorString={colorString} />
  );

  useEffect(() => client.members.request(guildId, [user.id]), [guildId, user.id]);

  return (
    <>
      <UserAvatar className={styles.avatar} user={useVisibleUser(user)} size={AvatarSizes.SIZE_16} />

      {text ? (
        <span className={styles.text}>{intl.format(text, { authorHook: (_, key) => renderName(key) })}</span>
      ) : (
        renderName()
      )}
    </>
  );
};
