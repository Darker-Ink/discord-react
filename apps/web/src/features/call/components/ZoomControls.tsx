import type { CallStream } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, Slider } from 'discord-mana';
import { use, useEffect, useRef } from 'react';
import { useIsStreamPaused } from '@/features/call/hooks/useIsStreamPaused';
import type { StreamZoom } from '@/features/call/hooks/useStreamZoom';
import { HoldContext } from '@/features/call/lib/idle';
import { MAX_ZOOM, MIN_ZOOM } from '@/features/call/lib/streamZoom';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { TileButton } from './TileButton';
import styles from './ZoomControls.module.css';
import { ZoomMinimap } from './ZoomMinimap';

/** For a click on a button. */
const STEP = 0.25;

interface ZoomControlsProps {
  participant: CallStream;
  zoom: StreamZoom;
}

/** Zooms in on a shared screen. There's only a button until the user does. */
export const ZoomControls = ({ participant, zoom }: ZoomControlsProps) => {
  const { level, isZoomed, isActive, zoomBy } = zoom;
  const stream = useClientStore('callVideos', ({ screens }) => screens[participant.id]?.stream);
  const isPaused = useIsStreamPaused(participant);
  const isOpen = isZoomed || isActive;
  const hold = use(HoldContext);
  const releaseRef = useRef<() => void>(undefined);

  const release = () => {
    releaseRef.current?.();
    releaseRef.current = undefined;
  };

  useEffect(() => release, []);

  if (!stream) {
    return null;
  }

  return (
    <div
      className={clsx(styles.controls, isOpen && styles.open)}
      onMouseEnter={() => {
        release();
        releaseRef.current = hold();
      }}
      onMouseLeave={release}
      onClick={(event) => event.stopPropagation()}
    >
      {isOpen && <ZoomMinimap zoom={zoom} stream={stream} isPaused={isPaused} />}

      <div className={styles.row}>
        {isOpen && (
          <>
            <TileButton
              label={intl.string(t.GO_LIVE_ZOOM_OUT)}
              Icon={MagnifyingGlassMinusIcon}
              isDisabled={!isZoomed}
              onClick={() => zoomBy((current) => current - STEP)}
            />

            <Slider
              aria-label={intl.string(t.GO_LIVE_ZOOM_LEVEL)}
              minValue={MIN_ZOOM}
              maxValue={MAX_ZOOM}
              step={0.01}
              value={level}
              formatValue={(value: number) => `${Math.round(value * 100)}%`}
              onChange={(value: number) => zoomBy(() => value, { isDirect: true })}
            />
          </>
        )}

        <TileButton
          label={intl.string(t.GO_LIVE_ZOOM_IN)}
          Icon={MagnifyingGlassPlusIcon}
          isDisabled={level >= MAX_ZOOM}
          onClick={() => zoomBy((current) => current + STEP)}
        />
      </div>
    </div>
  );
};
