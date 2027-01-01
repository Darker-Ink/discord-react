import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { MoreHorizontalIcon, VoiceNormalIcon, VoiceXIcon } from 'discord-mana';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { useUserVolume } from '@/shared/hooks/useUserVolume';
import type { StreamZoom } from '@/features/call/hooks/useStreamZoom';
import { useIsIdle } from '@/features/call/lib/idle';
import { TILE_WIDTHS } from '@/features/call/lib/tileSize';
import type { OpenTileMenu } from '@/features/call/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { TileButton } from './TileButton';
import { TileName, type TileNameProps } from './TileName';
import { ZoomControls } from './ZoomControls';
import styles from './TileOverlay.module.css';

interface TileOverlayProps extends TileNameProps {
  /** It's the large one. */
  isFocused: boolean;

  /** For a screen that can be zoomed. */
  zoom?: StreamZoom;

  onMenu?: OpenTileMenu;

  /** Instead of the ones for its menu. */
  buttons?: ReactNode;

  /** How far up the buttons are, in pixels, so that the bar at the bottom isn't over them. */
  buttonsBottom?: number;
}

/** The name and the buttons over a tile. */
export const TileOverlay = ({ isFocused, zoom, onMenu, buttons, buttonsBottom, ...nameProps }: TileOverlayProps) => {
  const { participant, width } = nameProps;
  const { kind, userId } = participant;
  const isIdle = useIsIdle();
  const isCompact = width <= TILE_WIDTHS.compact;
  const [isMenuOpen, setMenuOpen] = useState(false);
  const { isMuted } = useUserVolume(userId, 'stream');
  const isOwn = useClientStore('ownVoice', ({ userId: ownId }) => ownId === userId);
  const hasMute = kind === 'stream' && participant.isOpen && !isOwn && (!isCompact || isMuted);

  const openMenu = (event: MouseEvent<HTMLElement>) => {
    setMenuOpen(true);
    onMenu?.(participant, event, { isMinimal: true, onClose: () => setMenuOpen(false) });
  };

  return (
    <div className={clsx(styles.overlay, isCompact && styles.compact, isFocused && styles.passive)}>
      {width > TILE_WIDTHS.tiny && (
        <div className={styles.bottom}>
          <div className={styles.title}>
            <TileName {...nameProps} />
          </div>

          {(buttons || (zoom && kind === 'stream' && participant.isOpen)) && (
            <div className={clsx(styles.buttons, isIdle && styles.idle)} style={{ marginBottom: buttonsBottom }}>
              {zoom && kind === 'stream' && participant.isOpen && (
                <ZoomControls participant={participant} zoom={zoom} />
              )}

              {buttons}
            </div>
          )}

          {!buttons && !isFocused && onMenu && (
            <div className={clsx(styles.buttons, isIdle && styles.idle)} style={{ marginBottom: buttonsBottom }}>
              <TileButton
                label={intl.string(t.OPTIONS)}
                Icon={MoreHorizontalIcon}
                isOnHover={!isMenuOpen}
                onClick={openMenu}
              />

              {hasMute && (
                <TileButton
                  label={intl.string(isMuted ? t.UNMUTE : t.MUTE)}
                  Icon={isMuted ? VoiceXIcon : VoiceNormalIcon}
                  isPressed={isMuted}
                  isOnHover={!isMuted && !isMenuOpen}
                  onClick={() => client.voice.setMuted(userId, !isMuted, 'stream')}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
