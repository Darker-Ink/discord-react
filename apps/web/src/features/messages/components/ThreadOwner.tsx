import type { User } from '@discord/core';
import { createResolver, getMessageAuthor, NameWithRole } from 'discord-mana';
import { useRef } from 'react';
import { ProfilePopoutContainer } from '@/features/user-profile';
import { useResolvers } from '@/shared/hooks/useResolvers';
import styles from './ThreadOwner.module.css';

interface ThreadOwnerProps {
  user: User;
  guildId?: string;
}

/** Who started a thread. A click opens their profile. */
export const ThreadOwner = ({ user, guildId = undefined }: ThreadOwnerProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { nick, colorString } = getMessageAuthor(user, createResolver(useResolvers(guildId), null));

  return (
    <ProfilePopoutContainer user={user} guildId={guildId ?? null} targetElementRef={buttonRef} position="right">
      {(props) => (
        <button {...props} ref={buttonRef} type="button" className={styles.owner}>
          <NameWithRole name={nick} colorString={colorString} />
        </button>
      )}
    </ProfilePopoutContainer>
  );
};
