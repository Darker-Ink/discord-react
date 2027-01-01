import type { Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { setFloatingWindow, useFloatingWindow, WINDOW_WIDTHS } from '@/features/call/lib/floatingWindows';
import { TILE_GAP } from '@/features/call/lib/gridLayout';
import type { ClickTile, OpenTileMenu, TileParticipant } from '@/features/call/lib/types';
import { CornerFrame } from './CornerFrame';
import styles from './FocusPreviews.module.css';
import { ParticipantTile } from './ParticipantTile';

/** What's large decides who else is interesting, when there's no row. */
const getPreviews = (participants: TileParticipant[], focused: TileParticipant, ownUserId: string | null) => {
  const users = participants.filter(({ kind, hasVideo }) => kind === 'user' && hasVideo);

  const related =
    focused.kind === 'stream'
      ? users.find(({ userId }) => userId === focused.userId && userId !== ownUserId)
      : participants.find(
          (participant) => participant.kind === 'stream' && participant.userId === focused.userId && participant.isOpen,
        );

  const own = focused.id === ownUserId ? undefined : users.find(({ id }) => id === ownUserId);

  return [related, own].filter((participant) => participant !== undefined);
};

interface FocusPreviewsProps {
  channel: Channel;
  focused: TileParticipant;
  participants: TileParticipant[];

  /** Of the screen that they're over, in pixels. */
  width: number;

  height: number;
  onClick?: ClickTile;
  onMenu?: OpenTileMenu;
}

/** The user's own camera and the one of whoever shares the large screen, in a corner over it. */
export const FocusPreviews = ({
  channel,
  focused,
  participants,
  width,
  height,
  onClick,
  onMenu,
}: FocusPreviewsProps) => {
  const ownUserId = useClientStore('ownVoice', ({ userId }) => userId);
  const { corner, width: tileWidth } = useFloatingWindow('preview');
  const previews = getPreviews(participants, focused, ownUserId);
  const count = previews.length;

  if (count === 0 || width === 0) {
    return null;
  }

  const getTotal = (single: number) => single * count + TILE_GAP * (count - 1);

  return (
    <div className={styles.layer}>
      <CornerFrame
        corner={corner}
        width={getTotal(tileWidth)}
        minWidth={getTotal(WINDOW_WIDTHS.preview.min)}
        maxWidth={getTotal(WINDOW_WIDTHS.preview.max)}
        space={{ width, height }}
        edges={{ top: channel.guild_id ? 50 : 70, bottom: 70, left: 16, right: 16 }}
        onCornerChange={(next) => setFloatingWindow('preview', { corner: next })}
        onWidthChange={(total) => setFloatingWindow('preview', { width: (total - TILE_GAP * (count - 1)) / count })}
      >
        <div className={styles.previews}>
          {previews.map((participant) => (
            <ParticipantTile
              key={participant.id}
              className={styles.preview}
              participant={participant}
              channel={channel}
              width={tileWidth}
              fit="cover"
              onClick={onClick}
              onMenu={onMenu}
            />
          ))}
        </div>
      </CornerFrame>
    </div>
  );
};
