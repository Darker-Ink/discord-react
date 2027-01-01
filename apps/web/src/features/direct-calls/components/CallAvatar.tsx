import type { CallUser, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  AvatarSizes,
  Clickable,
  getAvatarSpecs,
  HeadphonesSlashIcon,
  Mask,
  MicrophoneDenyIcon,
  MicrophoneSlashIcon,
  SoundboardDenyIcon,
  useProfileAssets,
  useSpeakingStyles,
} from 'discord-mana';
import type { MouseEvent } from 'react';
import { useIsWindowFocused } from '@/shared/hooks/useIsWindowFocused';
import { useUser } from '@/shared/hooks/useEntities';
import { useVoiceStatus } from '@/features/soundboard';
import { useUserVolume } from '@/shared/hooks/useUserVolume';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import styles from './CallAvatar.module.css';
import { RingPulse } from './RingPulse';

interface CallAvatarProps {
  participant: CallUser;

  /** They don't all fit. */
  isSmall: boolean;

  onMenu: (event: MouseEvent<HTMLElement>) => void;
}

const SIZES = {
  large: {
    ...getAvatarSpecs(AvatarSizes.SIZE_80),
    masks: [Mask.Masks.AVATAR_CALL_80, Mask.Masks.AVATAR_CALL_STATUS_80],
  },
  small: {
    ...getAvatarSpecs(AvatarSizes.SIZE_40),
    masks: [Mask.Masks.AVATAR_CALL_40, Mask.Masks.AVATAR_CALL_STATUS_40],
  },
} as const;

const useStatus = ({ userId, participant }: CallUser) => {
  const { isMuted, isSoundboardMuted } = useUserVolume(userId);
  const state = participant?.state;

  if (isMuted) {
    return { label: t.LOCAL_MUTED, Icon: MicrophoneDenyIcon };
  }

  if (state?.self_deaf || state?.deaf) {
    return { label: t.VOICE_CHANNEL_DEAFENED, Icon: HeadphonesSlashIcon };
  }

  if (state?.self_mute || state?.mute) {
    return { label: t.VOICE_CHANNEL_MUTED, Icon: MicrophoneSlashIcon };
  }

  return isSoundboardMuted ? { label: t.VOICE_CHANNEL_SOUNDBOARD_MUTED, Icon: SoundboardDenyIcon } : null;
};

const KnownCallAvatar = ({ participant, isSmall, onMenu, user }: CallAvatarProps & { user: User }) => {
  const { isRinging, userId } = participant;
  const { size, status: iconSize, offset, masks } = SIZES[isSmall ? 'small' : 'large'];
  const visibleUser = useVisibleUser(user);
  const voiceStatus = useVoiceStatus(userId);
  const ring = useSpeakingStyles({ voiceStatus, voiceDb: -Infinity });
  const isFocused = useIsWindowFocused();
  const status = useStatus(participant);

  const src = useProfileAssets().profileAvatarURL({
    user: visibleUser,
    canAnimate: voiceStatus !== null && isFocused,
    size,
  });

  return (
    <Clickable
      className={styles.person}
      aria-label={
        status
          ? intl.formatToPlainString(t.VOICE_PANEL_USER_TOOLTIP, {
              userName: user.username,
              status: intl.string(status.label),
            })
          : user.username
      }
      onContextMenu={onMenu}
    >
      <RingPulse direction={isRinging ? 'outgoing' : null}>
        <Mask mask={masks[status ? 1 : 0]} width={size} height={size}>
          <img className={clsx(styles.image, isRinging && styles.ringing)} src={src} alt="" draggable={false} />
        </Mask>

        {!status && <div className={styles.ring} style={ring} />}

        {status && (
          <div className={styles.status} style={{ width: iconSize + 2 * offset, height: iconSize + 2 * offset }}>
            <status.Icon size="custom" width={iconSize} height={iconSize} color="var(--white)" />
          </div>
        )}
      </RingPulse>
    </Clickable>
  );
};

/** Someone in a call without videos, or who's called. */
export const CallAvatar = (props: CallAvatarProps) => {
  const user = useUser(props.participant.userId);

  return user ? <KnownCallAvatar {...props} user={user} /> : null;
};
