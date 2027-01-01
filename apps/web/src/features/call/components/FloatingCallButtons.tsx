import { type CallStream, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Popout, SettingsIcon, WindowLaunchIcon } from 'discord-mana';
import { useRef } from 'react';
import { openCallPopout } from '@/features/call/lib/openPopouts';
import type { TileParticipant } from '@/features/call/lib/types';
import { ManageStreamsMenu, stopSharing } from '@/features/screen-share';
import { useHoverIcon, useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { DISCONNECT, SCREEN_SHARE } from '@/shared/lib/iconAnimations';
import { CallButton } from './CallButton';
import styles from './FloatingCallButtons.module.css';
import { HeldPopout } from './HeldPopout';
import { ViewerCount } from './ViewerCount';

const LeaveIcon = () => {
  const { icon, hoverProps } = useHoverIcon(DISCONNECT);

  return (
    <CallButton label={intl.string(t.DISCONNECT_SELF)} onClick={() => client.voice.leave()} {...hoverProps}>
      <span className={styles.icon}>{icon}</span>
    </CallButton>
  );
};

const StopButton = ({ stream, isOwn }: { stream: CallStream; isOwn: boolean }) => {
  const { icon, hoverProps } = useToggleIcon(SCREEN_SHARE, true);

  return (
    <CallButton
      label={intl.string(isOwn ? t.STOP_STREAMING : t.STOP_WATCHING)}
      onClick={() => (isOwn ? stopSharing() : client.streams.stop(stream.id))}
      {...hoverProps}
    >
      <span className={styles.icon}>{icon}</span>
    </CallButton>
  );
};

const StreamSettingsButton = ({ channelId }: { channelId: string }) => {
  const ref = useRef<HTMLElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="top"
      animation={Popout.Animation.FADE}
      renderPopout={({ closePopout }) => (
        <HeldPopout>
          <ManageStreamsMenu channelId={channelId} onClose={closePopout} />
        </HeldPopout>
      )}
    >
      {({ onClick }) => (
        <CallButton ref={ref} label={intl.string(t.STREAMER_SETTINGS_TITLE)} Icon={SettingsIcon} onClick={onClick} />
      )}
    </Popout>
  );
};

interface FloatingCallButtonsProps {
  channel: Channel;

  /** What's in the small window. */
  participant: TileParticipant | undefined;
}

/** In the lower right corner of a small window with a call. */
export const FloatingCallButtons = ({ channel, participant }: FloatingCallButtonsProps) => {
  const ownId = useClientStore('ownVoice', ({ userId }) => userId);
  const isOwn = participant?.userId === ownId;

  return (
    <div className={styles.buttons}>
      {participant?.kind === 'stream' ? (
        <>
          <ViewerCount stream={participant} channel={channel} />

          {isOwn ? (
            <StreamSettingsButton channelId={channel.id} />
          ) : (
            <CallButton
              label={intl.string(t.POPOUT_PLAYER)}
              Icon={WindowLaunchIcon}
              onClick={() => openCallPopout(channel)}
            />
          )}

          <StopButton stream={participant} isOwn={isOwn} />
        </>
      ) : (
        <LeaveIcon />
      )}
    </div>
  );
};
