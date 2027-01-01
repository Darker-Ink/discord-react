import type { Channel, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Popout, StageModeratorIcon, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import { ParticipantTile, type ClickTile, type OpenTileMenu, type TileParticipant } from '@/features/call';
import { useIsModerator } from '@/features/stages/hooks/useIsModerator';
import { ProfilePopout } from '@/features/user-profile';
import { useUser } from '@/shared/hooks/useEntities';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import styles from './SpeakerTile.module.css';

interface SpeakerTileProps {
  tile: TileParticipant;
  channel: Channel;

  /** With the space around it, in pixels. */
  width: number;

  /** For what has a video. */
  onClick: ClickTile;

  onMenu: OpenTileMenu;
}

const ModeratorBadge = () => (
  <div className={styles.badge}>
    <Tooltip text={intl.string(t.STAGE_MODERATOR_TOOLTIP)}>
      <div className={styles.circle}>
        <StageModeratorIcon size="custom" width={32} height={32} color="var(--white)" />
      </div>
    </Tooltip>
  </div>
);

/** Someone on a stage, or their screen. Without a video, a click opens their profile. */
export const SpeakerTile = ({ tile, channel, width, onClick, onMenu }: SpeakerTileProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const user = useUser(tile.userId);
  const isModerator = useIsModerator(channel, tile.userId);
  const isReduced = useReducedMotion();
  const hasVideo = tile.kind === 'stream' || tile.hasVideo;

  const renderTile = (handleClick: ClickTile) => (
    <div ref={ref} className={styles.space} style={{ width }}>
      <div className={styles.sizer}>
        <ParticipantTile
          className={styles.tile}
          participant={tile}
          channel={channel}
          width={width}
          fit={tile.kind === 'user' ? 'cover' : 'contain'}
          hasPulse={!isReduced}
          onClick={handleClick}
          onMenu={onMenu}
        />

        {isModerator && tile.kind === 'user' && <ModeratorBadge />}
      </div>
    </div>
  );

  return hasVideo ? (
    renderTile(onClick)
  ) : (
    <Popout
      targetElementRef={ref}
      position="right"
      renderPopout={({ closePopout }) => (
        <ProfilePopout
          user={user as User}
          guildId={channel.guild_id ?? null}
          channelId={channel.id}
          closePopout={closePopout}
        />
      )}
    >
      {(popoutProps) => renderTile((_tile, event) => popoutProps.onClick(event))}
    </Popout>
  );
};
