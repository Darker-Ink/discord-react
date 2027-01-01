import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleErrorIcon, Tooltip } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useHasTrouble } from '@/shared/hooks/useHasTrouble';
import type { TileParticipant } from '@/features/call/lib/types';
import { useIsIdle } from '@/features/call/lib/idle';
import { TILE_WIDTHS } from '@/features/call/lib/tileSize';
import { LiveBadge } from './LiveBadge';
import styles from './TileStatus.module.css';

interface TileStatusProps {
  participant: TileParticipant;
  channel: Channel;

  /** Of the tile, in pixels. */
  width: number;

  isFocused: boolean;
}

const ConnectionWarning = ({ channelId, userId }: { channelId: string; userId: string }) =>
  useHasTrouble(channelId, userId) && (
    <Tooltip text={intl.string(t.NOTICE_USER_DISCONNECTED)} position="bottom">
      <div className={styles.warning}>
        <CircleErrorIcon color="var(--status-warning-background)" />
      </div>
    </Tooltip>
  );

/** The upper corner of a tile. A large stream says it in the header instead. */
export const TileStatus = ({ participant, channel, width, isFocused }: TileStatusProps) => {
  const isIdle = useIsIdle();
  const state = useClientStore('streams', ({ streams }) => streams[participant.id]?.state);
  const isLive = state !== 'failed' && state !== 'ended';

  return (
    <div className={styles.status}>
      {participant.kind === 'user' && <ConnectionWarning channelId={channel.id} userId={participant.userId} />}

      {participant.kind === 'stream' && participant.isOpen && isLive && !isFocused && (
        <LiveBadge stream={participant} hasQuality={width > TILE_WIDTHS.compact && !isIdle} />
      )}
    </div>
  );
};
