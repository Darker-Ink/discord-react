import { callExtras } from '@discord/settings';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import type { Idle } from '@/features/call/hooks/useIdle';
import { HoldContext, IdleContext } from '@/features/call/lib/idle';
import { CallEffects } from '@/features/soundboard';
import styles from './CallFrame.module.css';

interface CallFrameProps {
  channelId: string;
  idle: Idle;

  /** Nothing disappears, like before the user joined. */
  isAlwaysShown?: boolean;

  /** Darker behind the header and the buttons, so they can be seen over any video. */
  hasShade?: boolean;

  /** Only behind the header. The same as `hasShade` when left out. */
  hasUpperShade?: boolean;

  header: ReactNode;
  bottomStart?: ReactNode;
  bottomCenter?: ReactNode;
  bottomEnd?: ReactNode;
  children: ReactNode;

  /** Over everything. */
  overlay?: ReactNode;
}

/** The black screen of a call. The header and the buttons disappear while the mouse doesn't move. */
export const CallFrame = ({
  channelId,
  idle,
  isAlwaysShown = false,
  hasShade = true,
  hasUpperShade = hasShade,
  header,
  bottomStart,
  bottomCenter,
  bottomEnd,
  children,
  overlay,
}: CallFrameProps) => {
  const hasFlyingEmojis = callExtras.use('flyingEmojis');
  const isIdle = idle.isIdle && !isAlwaysShown;

  return (
    <HoldContext.Provider value={idle.hold}>
      <IdleContext.Provider value={isIdle}>
        <div
          className={clsx(styles.frame, isIdle && styles.idle)}
          onMouseMove={idle.wake}
          onMouseDown={idle.wake}
          onMouseLeave={idle.rest}
        >
          <div className={styles.controls}>
            {hasUpperShade && <div className={clsx(styles.shade, styles.upper)} />}
            {hasShade && <div className={clsx(styles.shade, styles.lower)} />}
            <div className={clsx(styles.section, styles.top)}>{header}</div>

            <div className={clsx(styles.section, styles.bottom)}>
              <div className={styles.edge}>{bottomStart}</div>
              <div className={styles.center}>{bottomCenter}</div>
              <div className={clsx(styles.edge, styles.end)}>{bottomEnd}</div>
            </div>
          </div>

          {children}
          {overlay}
          {hasFlyingEmojis && <CallEffects channelId={channelId} />}
        </div>
      </IdleContext.Provider>
    </HoldContext.Provider>
  );
};
