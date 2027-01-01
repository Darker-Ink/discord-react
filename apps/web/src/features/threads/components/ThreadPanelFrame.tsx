import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { MIN_PANEL_WIDTH, setPanelWidth, usePanelWidth } from '@/features/threads/lib/panelWidth';
import { useWindowWidth } from '@/shared/hooks/useWindowWidth';
import styles from './ThreadPanelFrame.module.css';

/** What the lists and the channel keep, in pixels. */
const RESERVED_WIDTH = 690;

const KEYBOARD_STEP = 10;

/** Next to the channel, or over it when there isn't enough room for both. Its edge can be dragged. */
export const ThreadPanelFrame = ({ children }: { children: ReactNode }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const maxWidth = useWindowWidth() - RESERVED_WIDTH;
  const isFloating = maxWidth <= MIN_PANEL_WIDTH;

  const clamp = (width: number) => Math.max(Math.min(width, maxWidth), MIN_PANEL_WIDTH);
  const width = clamp(usePanelWidth());

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button === 0) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = ({ currentTarget, pointerId, clientX }: PointerEvent<HTMLElement>) => {
    if (currentTarget.hasPointerCapture(pointerId)) {
      setPanelWidth(clamp((frameRef.current?.getBoundingClientRect().right ?? 0) - clientX));
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const change = { ArrowLeft: KEYBOARD_STEP, ArrowRight: -KEYBOARD_STEP }[event.key];

    if (change) {
      event.preventDefault();
      setPanelWidth(clamp(width + change));
    }
  };

  return (
    <div ref={frameRef} className={clsx(styles.frame, isFloating && styles.floating)} style={{ width }}>
      {!isFloating && (
        <div
          className={styles.handle}
          role="separator"
          tabIndex={0}
          aria-label={intl.string(t.RESIZE_SIDEBAR)}
          aria-orientation="vertical"
          aria-valuemin={MIN_PANEL_WIDTH}
          aria-valuemax={maxWidth}
          aria-valuenow={width}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onKeyDown={handleKeyDown}
        />
      )}

      <div className={styles.panel}>{children}</div>
    </div>
  );
};
