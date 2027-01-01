import { HelpArticle, type CallStream } from '@discord/core';
import { intl, t } from '@discord/i18n';
import hiddenArtwork from '@/features/call/assets/stream-hidden.svg';
import { useIsOwnPreviewPaused } from '@/features/call/hooks/useIsOwnPreviewPaused';
import { useIsStreamPaused } from '@/features/call/hooks/useIsStreamPaused';
import type { StreamZoom } from '@/features/call/hooks/useStreamZoom';
import { getStreamNotice, STREAM_ERROR } from '@/features/call/lib/streamNotice';
import { TILE_WIDTHS } from '@/features/call/lib/tileSize';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { CallVideo, type VideoFit } from './CallVideo';
import { EndedStream } from './EndedStream';
import { StreamPreview } from './StreamPreview';
import styles from './StreamTile.module.css';
import { TileMessage } from './TileMessage';
import { WatchButtons } from './WatchButtons';

/** In pixels. Narrower tiles stay empty until there's a picture of the screen. */
const MIN_ARTWORK_WIDTH = 340;

export interface StreamTileProps {
  participant: CallStream;

  /** Of the tile, in pixels. */
  width: number;

  fit: VideoFit;

  /** It's the large one already, so this is only the small tile for it. */
  isSelected: boolean;

  isPaused: boolean;

  /** Without it, it can't be zoomed. */
  zoom?: StreamZoom;

  onResize?: (width: number, height: number) => void;

  /** Watches it next to the others. */
  onAdd: () => void;
}

/** Someone's shared screen, or what it looks like before the user watches it. */
export const StreamTile = ({
  participant,
  width,
  fit,
  isSelected,
  isPaused,
  zoom,
  onResize,
  onAdd,
}: StreamTileProps) => {
  const { id, userId, name, isHidden, isOpen } = participant;
  const isOwnPaused = useIsOwnPreviewPaused(userId);
  const isStreamPaused = useIsStreamPaused(participant);
  const isOwn = useClientStore('ownVoice', ({ userId: ownId }) => ownId === userId);
  const state = useClientStore('streams', ({ streams }) => streams[id]?.state);
  const video = useClientStore('callVideos', ({ screens }) => screens[id]?.stream ?? null);

  if (state === 'ended') {
    return <EndedStream stream={participant} width={width} />;
  }

  if (state === 'failed') {
    return (
      <div className={styles.content}>
        <TileMessage
          width={width}
          title={intl.string(t.STREAM_FAILED_TITLE)}
          description={intl.format(t.STREAM_FAILED_DESCRIPTION, { helpUrl: helpArticle(HelpArticle.StreamFailed) })}
          errorCode={intl.formatToPlainString(t.AV_ERROR_CODE, { errorCode: STREAM_ERROR.failed })}
          buttonText={isSelected ? undefined : intl.string(t.CLOSE_STREAM)}
          onButtonClick={() => client.streams.stop(id)}
        />
      </div>
    );
  }

  if (isHidden) {
    return (
      <div className={styles.content}>
        <TileMessage
          width={width}
          artwork={hiddenArtwork}
          title={width < TILE_WIDTHS.roomy ? undefined : intl.string(t.STREAM_HIDDEN)}
        />

        {!isSelected && <WatchButtons width={width} variant="secondary" onAdd={onAdd} />}
      </div>
    );
  }

  if (isOpen && !isSelected) {
    const notice = state && getStreamNotice(state, { name, isOwn, isOwnPaused });

    return (
      <>
        <CallVideo
          stream={video}
          streamKey={id}
          userId={userId}
          fit={fit}
          isPaused={isPaused || isStreamPaused}
          zoom={zoom}
          className={styles.content}
          onResize={onResize}
        />

        {notice && (
          <div className={styles.notice}>
            <TileMessage width={width} {...notice} />
          </div>
        )}
      </>
    );
  }

  return (
    <div className={styles.content}>
      <StreamPreview stream={participant} isFaint={!isOpen} hasFallback={width >= MIN_ARTWORK_WIDTH} />
      {!isSelected && <WatchButtons width={width} variant="overlay-secondary" onAdd={onAdd} />}
    </div>
  );
};
