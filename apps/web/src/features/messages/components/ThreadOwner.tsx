import type { User } from '@discord-react/core';
import { createResolver, getMessageAuthor, NameWithRole, UserPopoutContainer } from 'discord-mana';
import { useRef } from 'react';
import { ProfilePopout } from '@/features/user-profile';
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
    <UserPopoutContainer
      user={user}
      targetElementRef={buttonRef}
      position="right"
      renderPopout={({ closePopout }) => (
        <ProfilePopout user={user} guildId={guildId ?? null} channelId={null} closePopout={closePopout} />
      )}
    >
      {(props) => (
        <button {...props} ref={buttonRef} type="button" className={styles.owner}>
          <NameWithRole name={nick} colorString={colorString} />
        </button>
      )}
    </UserPopoutContainer>
  );
};
