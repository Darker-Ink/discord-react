import type { Channel } from '@discord/core';
import type { Row } from '@/features/call/lib/rowParticipants';
import type { ClickTile, OpenTileMenu } from '@/features/call/lib/types';
import { ParticipantTile } from './ParticipantTile';
import styles from './TileRow.module.css';

interface TileRowProps {
  row: Row;
  channel: Channel;

  /** Who's large. */
  focusedId: string;

  isPaused: boolean;
  onClick?: ClickTile;
  onMenu?: OpenTileMenu;
}

/** The small tiles under the large one. */
export const TileRow = ({ row, channel, focusedId, isPaused, onClick, onMenu }: TileRowProps) => (
  <div className={styles.row}>
    {row.participants.map((participant) => (
      <ParticipantTile
        key={participant.id}
        className={styles.tile}
        participant={participant}
        channel={channel}
        width={row.tileWidth}
        isSelected={participant.id === focusedId}
        isPaused={isPaused}
        fit="landscape"
        onClick={onClick}
        onMenu={onMenu}
      />
    ))}
  </div>
);
