import type { CallUser, Channel, User } from '@discord/core';
import { AnimatedAvatar, AvatarSizes, getAvatarDecoration, useProfileAssets } from 'discord-mana';
import clsx from 'clsx';
import { SMALL_AVATAR_WIDTH } from '@/features/call/lib/tileSize';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useUser } from '@/shared/hooks/useEntities';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getAvatarURL } from '@/shared/lib/avatars';
import { CallVideo, type VideoFit } from './CallVideo';
import { SpeakingPulse } from './SpeakingPulse';
import styles from './UserTile.module.css';
import { UserBackdrop } from './UserBackdrop';

const DECORATION_SCALE = 1.2;

export interface UserTileProps {
  participant: CallUser;
  channel: Channel;

  /** Of the tile, in pixels. */
  width: number;

  fit: VideoFit;

  /** Shows the avatar even for someone with a camera. */
  isVideoHidden: boolean;

  isPaused: boolean;
  isSpeaking: boolean;

  /** The mouse is on it, so an animated avatar plays. */
  isHovered: boolean;

  /** The user blocked or ignored them. */
  isFaded: boolean;

  /** With waves around the avatar. */
  hasPulse: boolean;

  onResize?: (width: number, height: number) => void;
}

const Face = ({ user, name, ...props }: UserTileProps & { user: User; name: string }) => {
  const { channel, width, isSpeaking, isHovered, isFaded, hasPulse } = props;
  const assets = useProfileAssets();
  const visibleUser = useVisibleUser(user);
  const decoration = getAvatarDecoration(visibleUser);
  const [size, pixels] = width < SMALL_AVATAR_WIDTH ? [AvatarSizes.SIZE_40, 40] : [AvatarSizes.SIZE_80, 80];
  const animate = isHovered || isSpeaking;

  const avatar = (
    <AnimatedAvatar
      size={size}
      src={getAvatarURL(visibleUser, channel.guild_id, { size: pixels, animate })}
      avatarDecoration={
        decoration && assets.avatarDecorationURL({ decoration, canAnimate: animate, size: pixels * DECORATION_SCALE })
      }
      aria-label={name}
    />
  );

  return (
    <div className={clsx(styles.content, isFaded && styles.faded)}>
      <UserBackdrop user={visibleUser} guildId={channel.guild_id}>
        {hasPulse && isSpeaking ? <SpeakingPulse>{avatar}</SpeakingPulse> : avatar}
      </UserBackdrop>
    </div>
  );
};

/** What's in the tile of someone: their camera, or else their avatar. */
export const UserTile = (props: UserTileProps) => {
  const { participant, fit, isVideoHidden, isPaused, onResize } = props;
  const { userId, name, hasVideo } = participant;
  const user = useUser(userId);
  const isOwn = useClientStore('ownVoice', ({ userId: ownId }) => ownId === userId);

  const { stream, isDisabled } = useClientStore('callVideos', ({ cameras, disabledUserIds }) => ({
    stream: cameras[userId]?.stream ?? null,
    isDisabled: disabledUserIds.has(userId),
  }));

  if (hasVideo && !isVideoHidden && !isDisabled) {
    return (
      <CallVideo
        stream={stream}
        streamKey={null}
        userId={userId}
        fit={fit}
        isMirrored={isOwn}
        isPaused={isPaused}
        className={styles.content}
        onResize={onResize}
      />
    );
  }

  return user ? <Face {...props} user={user} name={name} /> : null;
};
