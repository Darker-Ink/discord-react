import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  ClickableContainer,
  PhoneIcon,
  ScreenIcon,
  SpeakingSpreadDirections,
  useSpeakingStyles,
  VideoIcon,
} from 'discord-mana';
import { useState, type ReactNode } from 'react';
import { useVoiceStatus } from '@/features/soundboard';
import { useSpeaking } from '@/shared/hooks/useSpeaking';
import { useIsUnwanted } from '@/shared/hooks/useIsUnwanted';
import { useStreamZoom } from '@/features/call/hooks/useStreamZoom';
import type { ClickTile, OpenTileMenu, TileParticipant } from '@/features/call/lib/types';
import { client } from '@/shared/lib/client';
import { parseStreamKey } from '@discord/core';
import type { VideoFit } from './CallVideo';
import styles from './ParticipantTile.module.css';
import { StreamTile } from './StreamTile';
import { TileOverlay } from './TileOverlay';
import { TileStatus } from './TileStatus';
import { UserTile } from './UserTile';

export interface ParticipantTileProps {
  participant: TileParticipant;
  channel: Channel;

  /** In pixels. It decides what there's room for. */
  width: number;

  /** It's the large one. */
  isFocused?: boolean;

  /** It's the small tile of the large one. */
  isSelected?: boolean;

  /** It reaches the edges of the screen. */
  hasNoBorder?: boolean;

  fit?: VideoFit;

  /** Shows the avatar even for someone with a camera, like before the user joined. */
  isVideoHidden?: boolean;

  isPaused?: boolean;

  /** With waves around the avatar of someone who talks. */
  hasPulse?: boolean;

  /** Instead of the ones for its menu. */
  buttons?: ReactNode;

  /** How far up the buttons are, in pixels. */
  buttonsBottom?: number;

  /** Without it, the tile can't be clicked. */
  onClick?: ClickTile;

  onMenu?: OpenTileMenu;

  /** The size of the video itself changed. */
  onVideoResize?: (width: number, height: number) => void;

  className?: string;

  /** Over the tile. */
  children?: ReactNode;
}

/** Someone in a call, or their screen. */
export const ParticipantTile = ({
  participant,
  channel,
  width,
  isFocused = false,
  isSelected = false,
  hasNoBorder = false,
  fit = 'contain',
  isVideoHidden = false,
  isPaused = false,
  hasPulse = false,
  buttons,
  buttonsBottom,
  onClick,
  onMenu,
  onVideoResize,
  className,
  children,
}: ParticipantTileProps) => {
  const { kind, userId, name } = participant;
  const isStream = kind === 'stream';
  const [isHovered, setHovered] = useState(false);
  const { isBlocked, isIgnored } = useIsUnwanted(userId);
  const isSpeaking = useSpeaking(userId) && !isStream;
  const streamZoom = useStreamZoom();
  const zoom = isStream && isFocused ? streamZoom : undefined;
  const voiceStatus = useVoiceStatus(userId);

  const speakingStyles = useSpeakingStyles({
    voiceStatus: isStream ? null : voiceStatus,
    voiceDb: -Infinity,
    spreadDirection: SpeakingSpreadDirections.INSET_ONLY,
  });

  const SelectedIcon = isStream ? ScreenIcon : participant.hasVideo ? VideoIcon : PhoneIcon;

  return (
    <div
      className={clsx(styles.wrapper, kind === 'user' && participant.isRinging && styles.ringing, className)}
      data-call-tile={participant.id}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <ClickableContainer
        className={clsx(styles.tile, hasNoBorder && styles.withoutBorder, !onClick && styles.static)}
        focusProps={{ offset: 1 }}
        aria-label={
          isStream
            ? intl.formatToPlainString(t.CALL_TILE_A11Y_LABEL_STREAM, { streamerName: name })
            : intl.formatToPlainString(t.CALL_TILE_A11Y_LABEL_USER, { username: name })
        }
        onClick={(event) => onClick?.(participant, event)}
        onContextMenu={(event) => onMenu?.(participant, event, { isMinimal: isStream, onClose: () => undefined })}
      >
        {isStream ? (
          <StreamTile
            participant={participant}
            width={width}
            fit={fit}
            isSelected={isSelected}
            isPaused={isPaused}
            zoom={zoom}
            onResize={onVideoResize}
            onAdd={() => client.streams.watch(parseStreamKey(participant.id), { isAdded: true })}
          />
        ) : (
          <UserTile
            participant={participant}
            channel={channel}
            width={width}
            fit={fit}
            isVideoHidden={isVideoHidden || isSelected}
            isPaused={isPaused}
            isSpeaking={isSpeaking}
            isHovered={isHovered}
            isFaded={isBlocked || isIgnored}
            hasPulse={hasPulse}
            onResize={onVideoResize}
          />
        )}

        {!hasNoBorder && <TileStatus participant={participant} channel={channel} width={width} isFocused={isFocused} />}

        {isSelected && (
          <div className={styles.selected}>
            <SelectedIcon size="custom" width={32} height={32} color="currentColor" />
          </div>
        )}

        <TileOverlay
          participant={participant}
          channel={channel}
          width={width}
          isBlocked={isBlocked}
          isIgnored={isIgnored}
          isFocused={isFocused}
          buttons={buttons}
          zoom={zoom}
          buttonsBottom={buttonsBottom}
          onMenu={onMenu}
        />

        {!hasNoBorder && <div className={styles.ring} style={isFocused ? undefined : speakingStyles} />}
        {children}
      </ClickableContainer>
    </div>
  );
};
