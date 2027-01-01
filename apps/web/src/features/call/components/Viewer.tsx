import type { Channel, User } from '@discord/core';
import { Clickable, Popout, Text } from 'discord-mana';
import { useRef } from 'react';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopout } from '@/features/user-profile';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useMember } from '@/shared/hooks/useEntities';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getDisplayName } from '@/shared/lib/names';
import styles from './Viewer.module.css';

const AVATAR_SIZE = 24;

interface ViewerProps {
  user: User;
  channel: Channel;
}

/** One line in the list of people who watch a stream. */
export const Viewer = ({ user, channel }: ViewerProps) => {
  const rowRef = useRef<HTMLElement>(null);
  const member = useMember(channel.guild_id, user.id);
  const place = { guildId: channel.guild_id ?? null, channelId: channel.id };

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} {...place} userId={user.id} />
  ));

  return (
    <>
      <Popout
        targetElementRef={rowRef}
        position="left"
        renderPopout={({ closePopout }) => <ProfilePopout {...place} user={user} closePopout={closePopout} />}
      >
        {(popoutProps) => (
          <Clickable {...popoutProps} innerRef={rowRef} className={styles.viewer} onContextMenu={openContextMenu}>
            <img className={styles.avatar} src={getAvatarURL(user, channel.guild_id, { size: AVATAR_SIZE })} alt="" />

            <Text variant="body-sm/medium" color="text-default" lineClamp={1}>
              {getDisplayName(user, member)}
            </Text>
          </Clickable>
        )}
      </Popout>

      {contextMenu}
    </>
  );
};
