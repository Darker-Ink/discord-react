import { ChannelType, type Channel } from '@discord/core';
import { ScrollerThin, useElementSize } from 'discord-mana';
import { useMemo, type CSSProperties } from 'react';
import { useCanInviteToVoice } from '@/features/call/hooks/useCanInviteToVoice';
import { getGridLayout, TILE_GAP } from '@/features/call/lib/gridLayout';
import { TILE_RATIO } from '@/features/call/lib/tileSize';
import type { ClickTile, OpenTileMenu, TileParticipant } from '@/features/call/lib/types';
import styles from './CallGrid.module.css';
import { InviteTile } from './InviteTile';
import { ParticipantTile } from './ParticipantTile';

/** What the header and the buttons keep at the top and the bottom, in pixels. */
const EDGE = 64;

interface CallGridProps {
  channel: Channel;
  participants: TileParticipant[];

  /** How many people are in the call, with the ones that aren't shown. */
  userCount: number;

  onClick?: ClickTile;
  onMenu?: OpenTileMenu;
}

/** Everyone in the same size, as large as it gets. */
export const CallGrid = ({ channel, participants, userCount, onClick, onMenu }: CallGridProps) => {
  const { ref, width = 0, height = 0 } = useElementSize();
  const canInvite = useCanInviteToVoice(channel);
  const hasInvite = canInvite && userCount === 1 && channel.type !== ChannelType.GuildStageVoice;
  const count = participants.length + (hasInvite ? 1 : 0);

  const { tileWidth, columns, rows } = useMemo(
    () => getGridLayout(count, Math.max(0, width - 2 * TILE_GAP), Math.max(0, height - 2 * EDGE)),
    [count, width, height],
  );

  const rowHeight = Math.floor(tileWidth / TILE_RATIO) + TILE_GAP;
  const space = Math.max(0, height - 2 * EDGE - rowHeight * rows) / 2;

  const style = {
    '--call-tile-width': `${tileWidth}px`,
    maxWidth: columns * (tileWidth + TILE_GAP),
    paddingTop: EDGE + space,
    paddingBottom: EDGE + space,
  } as CSSProperties;

  return (
    <ScrollerThin ref={ref} className={styles.scroller} fade>
      <div className={styles.grid} style={style}>
        {participants.map((participant) => (
          <ParticipantTile
            key={participant.id}
            className={styles.tile}
            participant={participant}
            channel={channel}
            width={tileWidth}
            onClick={onClick}
            onMenu={onMenu}
          />
        ))}

        {hasInvite && (
          <div className={styles.tile}>
            <InviteTile channel={channel} />
          </div>
        )}
      </div>
    </ScrollerThin>
  );
};
