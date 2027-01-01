import type { Channel } from '@discord/core';
import { animated, config } from '@react-spring/web';
import clsx from 'clsx';
import { useElementSize, useSpring, useTransition } from 'discord-mana';
import { useEffect, useState } from 'react';
import { useRow } from '@/features/call/hooks/useRow';
import { useIsRowHidden } from '@/features/call/lib/callScreens';
import { getFocusLayout, hasRoomForRow, ROW_HEIGHT } from '@/features/call/lib/focusLayout';
import { useIsIdle } from '@/features/call/lib/idle';
import type { ClickTile, OpenTileMenu, TileParticipant } from '@/features/call/lib/types';
import styles from './FocusedCall.module.css';
import { FocusPreviews } from './FocusPreviews';
import { ParticipantTile } from './ParticipantTile';
import { RowToggle } from './RowToggle';
import { TileRow } from './TileRow';

const SPRING = { ...config.stiff, clamp: true };

/** The size of a video is known shortly after it's shown, in milliseconds. Until then it would jump. */
const SIZE_TIMEOUT = 250;

const ROW_DELAY = 100;

interface FocusedCallProps {
  channel: Channel;

  /** The large one. */
  focused: TileParticipant;

  /** Everyone, the large one too. */
  participants: TileParticipant[];

  /** In a DM with its messages under it there's only the large one. */
  canShowRow?: boolean;

  onClick?: ClickTile;
  onMenu?: OpenTileMenu;
}

/** One person or screen as large as possible, with everyone else in a row under it. */
export const FocusedCall = ({
  channel,
  focused,
  participants,
  canShowRow = true,
  onClick,
  onMenu,
}: FocusedCallProps) => {
  const { ref, width = 0, height = 0 } = useElementSize();
  const isIdle = useIsIdle();
  const isRowHidden = useIsRowHidden(channel.id) || !canShowRow;
  const hasRow = !isRowHidden && hasRoomForRow(height);
  const hasToggle = canShowRow && hasRoomForRow(height);
  const [ratio, setRatio] = useState<number | null>(null);
  const [isWaiting, setWaiting] = useState(true);
  const [isMoving, setMoving] = useState(false);

  const layout = getFocusLayout({
    width,
    height,
    hasRow,
    ratio: focused.hasVideo || focused.kind === 'stream' ? ratio : null,
  });

  const row = useRow(participants, width);
  const motion = isWaiting || width === 0 ? 'animate-never' : 'respect-motion-settings';

  useEffect(() => {
    const timer = setTimeout(() => setWaiting(false), SIZE_TIMEOUT);

    return () => clearTimeout(timer);
  }, []);

  const tile = useSpring({ width: layout.tileWidth, top: hasRow ? -ROW_HEIGHT / 2 : 0, config: SPRING }, motion);
  const toggle = useSpring({ bottom: layout.toggleBottom, config: SPRING }, motion);

  const rowSpring = useSpring(
    {
      shown: hasRow ? 1 : 0,
      delay: hasRow && !layout.isRowFree ? ROW_DELAY : 0,
      config: SPRING,
      onStart: () => setMoving(true),
      onRest: () => setMoving(false),
    },
    motion,
  );

  const transition = useTransition(
    focused,
    {
      keys: ({ id }: TileParticipant) => id,
      config: SPRING,
      initial: null,
      from: { opacity: 0 },
      enter: { opacity: 1 },
      leave: { opacity: 0 },
    },
    motion,
  );

  const handleResize = (videoWidth: number, videoHeight: number) => {
    setRatio(videoWidth > 0 && videoHeight > 0 ? videoWidth / videoHeight : null);
    setWaiting(false);
  };

  return (
    <div ref={ref} className={styles.screen}>
      <div className={clsx(styles.stack, isWaiting && styles.waiting)}>
        <animated.div className={styles.large} style={{ top: tile.top }}>
          <animated.div className={styles.sizer} style={{ width: tile.width }}>
            <div className={styles.shape} style={{ aspectRatio: layout.ratio }}>
              {transition((style, participant) => (
                <animated.div className={styles.layer} style={style}>
                  <ParticipantTile
                    className={styles.tile}
                    participant={participant}
                    channel={channel}
                    width={width}
                    isFocused
                    hasNoBorder={layout.hasNoBorder}
                    buttonsBottom={layout.covered}
                    onClick={onClick}
                    onMenu={onMenu}
                    onVideoResize={handleResize}
                  />
                </animated.div>
              ))}
            </div>
          </animated.div>

          {hasToggle && (
            <animated.div className={clsx(styles.toggle, isIdle && styles.idle)} style={{ bottom: toggle.bottom }}>
              <RowToggle channelId={channel.id} />
            </animated.div>
          )}
        </animated.div>

        <animated.div
          className={styles.row}
          style={{
            y: rowSpring.shown.to((shown) => (shown * ROW_HEIGHT) / 2),
            opacity: rowSpring.shown,
            visibility: rowSpring.shown.to((shown) => (shown === 0 ? 'hidden' : 'visible')),
          }}
        >
          {(hasRow || isMoving) && (
            <TileRow
              row={row}
              channel={channel}
              focusedId={focused.id}
              isPaused={isMoving || !hasRow}
              onClick={onClick}
              onMenu={onMenu}
            />
          )}
        </animated.div>
      </div>

      {!hasRow && (
        <FocusPreviews
          channel={channel}
          focused={focused}
          participants={participants}
          width={width}
          height={height}
          onClick={onClick}
          onMenu={onMenu}
        />
      )}
    </div>
  );
};
