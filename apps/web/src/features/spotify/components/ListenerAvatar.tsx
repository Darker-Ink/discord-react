import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Mask, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopoutContainer } from '@/features/user-profile';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useSmallAvatar } from '@/shared/hooks/useSmallAvatar';
import styles from './ListenerAvatar.module.css';

const SIZE = 20;

interface ListenerAvatarProps {
  user: User;
  isHost: boolean;

  /** Leaves room for the next one. */
  isCut: boolean;
}

/** Someone who listens along. Opens their profile. */
export const ListenerAvatar = ({ user, isHost, isCut }: ListenerAvatarProps) => {
  const avatarRef = useRef<HTMLElement>(null);
  const src = useSmallAvatar(user);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={null} />
  ));

  const image = <img className={styles.image} src={src} width={SIZE} height={SIZE} alt="" />;

  return (
    <>
      <ProfilePopoutContainer user={user} targetElementRef={avatarRef} position="top" align="center">
        {(popoutProps) => (
          <Tooltip text={intl.string(isHost ? t.SPOTIFY_LISTEN_ALONG_HOST : t.SPOTIFY_LISTEN_ALONG_LISTENER)}>
            <Clickable
              {...popoutProps}
              innerRef={avatarRef}
              className={isCut ? styles.overlapped : undefined}
              aria-label={user.username}
              onContextMenu={openContextMenu}
            >
              {isCut ? (
                <Mask mask={Mask.Masks.VOICE_USER_SUMMARY_ITEM} width={SIZE} height={SIZE}>
                  {image}
                </Mask>
              ) : (
                image
              )}
            </Clickable>
          </Tooltip>
        )}
      </ProfilePopoutContainer>

      {contextMenu}
    </>
  );
};
