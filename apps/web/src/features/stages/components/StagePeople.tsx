import { getJoinProblem, parseStreamKey, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ScrollerThin } from 'discord-mana';
import { useState } from 'react';
import { useCall, type ClickTile, type OpenTileMenu } from '@/features/call';
import { useSpeakerTiles } from '@/features/stages/hooks/useSpeakerTiles';
import type { Stage } from '@/features/stages/hooks/useStage';
import { AUDIENCE_TILE_WIDTH, getStageLayout } from '@/features/stages/lib/stageLayout';
import { client } from '@/shared/lib/client';
import { AudienceTile } from './AudienceTile';
import { SectionHeader } from './SectionHeader';
import { SpeakerTile } from './SpeakerTile';
import styles from './StagePeople.module.css';

interface StagePeopleProps {
  channel: Channel;
  stage: Stage;

  /** Of the stage, in pixels. */
  width: number;

  onMenu: OpenTileMenu;
  onScrolledChange: (isScrolled: boolean) => void;
}

/** Everyone on a stage, and under them everyone who listens. */
export const StagePeople = ({ channel, stage, width, onMenu, onScrolledChange }: StagePeopleProps) => {
  const { focusedId } = useCall(channel.id);
  const tiles = useSpeakerTiles(channel);
  const [isLarge, setLarge] = useState(false);
  const [areSpeakersHidden, setSpeakersHidden] = useState(false);
  const [isAudienceHidden, setAudienceHidden] = useState(false);
  const { columns, tileWidth, getFocusedWidth } = getStageLayout(width);

  // Only what has a video can be large.
  const focused = tiles.find(({ id, kind, hasVideo }) => id === focusedId && (kind === 'stream' || hasVideo));
  const others = tiles.filter((tile) => tile !== focused);

  /** The first click shows it over the others, the second one makes it as wide as the stage. */
  const handleClick: ClickTile = (tile, event) => {
    if (tile.kind === 'stream' && !tile.isOpen) {
      if (getJoinProblem(client.stores, client.permissions, channel) !== null) {
        return;
      }

      client.streams.watch(parseStreamKey(tile.id), { isAdded: event.shiftKey });
    }

    if (tile.id !== focused?.id) {
      setLarge(false);
      client.voice.setFocus(channel.id, tile.id);
    } else if (isLarge) {
      setLarge(false);
      client.voice.setFocus(channel.id, null);
    } else {
      setLarge(true);
    }
  };

  return (
    <ScrollerThin
      className={clsx(styles.scroller, !focused && styles.belowHeader)}
      fade
      onScroll={(event) => onScrolledChange(event.currentTarget.scrollTop > 0)}
    >
      {focused && (
        <div className={styles.focused}>
          <SpeakerTile
            tile={focused}
            channel={channel}
            width={getFocusedWidth(isLarge)}
            onClick={handleClick}
            onMenu={onMenu}
          />
        </div>
      )}

      {stage.speakers.length > 0 && (
        <>
          <SectionHeader
            label={intl.string(t.SPEAKER_LABEL)}
            count={stage.speakers.length}
            speakers={stage.speakers}
            stream={tiles.find((tile) => tile.kind === 'stream')}
            channel={channel}
            isCollapsed={areSpeakersHidden}
            onToggle={() => setSpeakersHidden(!areSpeakersHidden)}
          />

          {!areSpeakersHidden && (
            <div className={styles.speakers} style={{ maxWidth: columns * tileWidth }}>
              {others.map((tile) => (
                <SpeakerTile
                  key={tile.id}
                  tile={tile}
                  channel={channel}
                  width={tileWidth}
                  onClick={handleClick}
                  onMenu={onMenu}
                />
              ))}
            </div>
          )}
        </>
      )}

      {stage.audience.length > 0 && (
        <>
          <SectionHeader
            label={intl.string(t.AUDIENCE_LABEL)}
            count={stage.audience.length}
            isCollapsed={isAudienceHidden}
            onToggle={() => setAudienceHidden(!isAudienceHidden)}
          />

          {!isAudienceHidden && (
            <div
              className={styles.audience}
              style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${AUDIENCE_TILE_WIDTH}px, 1fr))` }}
            >
              {stage.audience.map((person) => (
                <AudienceTile key={person.state.user_id} person={person} channel={channel} />
              ))}
            </div>
          )}
        </>
      )}
    </ScrollerThin>
  );
};
