import type { EventUser } from '@discord/core';
import clsx from 'clsx';
import { useRef } from 'react';
import { Avatar, Clickable, getDefaultAvatarURL, Text, UserPopoutContainer } from 'discord-mana';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopout } from '@/features/user-profile';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useUser } from '@/shared/hooks/useEntities';
import { usePresence } from '@/shared/hooks/usePresence';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './InterestedUserRow.module.css';

interface InterestedUserRowProps {
  eventUser: EventUser;
  guildId: string;
}

const LoadedRow = ({ user: givenUser, guildId }: { user: Person; guildId: string }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const user = useVisibleUser(givenUser);
  const presence = usePresence(user.id, guildId);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={guildId} />
  ));

  return (
    <>
      <UserPopoutContainer
        user={user}
        targetElementRef={rowRef}
        position="left"
        spacing={16}
        renderPopout={({ closePopout }) => (
          <ProfilePopout user={user} guildId={guildId} channelId={null} closePopout={closePopout} />
        )}
      >
        {(props, { isShown }) => (
          <Clickable
            {...props}
            innerRef={rowRef}
            className={clsx(styles.row, { [styles.selected]: isShown })}
            onContextMenu={openContextMenu}
          >
            <Avatar
              className={styles.avatar}
              src={getDefaultAvatarURL(user, 24)}
              size="SIZE_24"
              status={presence?.status ?? 'offline'}
              aria-label={user.username}
            />

            <div className={styles.name}>
              <Text tag="span" variant="body-md/medium" color="none">
                {getDisplayName(user)}
              </Text>
            </div>
          </Clickable>
        )}
      </UserPopoutContainer>

      {contextMenu}
    </>
  );
};

/** A click opens their profile. */
export const InterestedUserRow = ({ eventUser, guildId }: InterestedUserRowProps) => {
  const known = useUser(eventUser.user_id);
  const user = known ?? eventUser.user;

  return user ? <LoadedRow user={{ ...user, nick: eventUser.member?.nick } as Person} guildId={guildId} /> : null;
};
