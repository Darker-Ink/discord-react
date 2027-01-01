import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { useRenderWindow } from 'discord-mana';
import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { MIN_PANEL_WIDTH, setPanelWidth, usePanelWidth, type PanelKind } from '@/features/threads/lib/panelWidth';
import { useWindowWidth } from '@/shared/hooks/useWindowSize';
import styles from './ThreadPanelFrame.module.css';

/** What the lists keep, which a window for only a call doesn't have. In pixels. */
const LISTS_WIDTH = 375;

/** What the lists and the page keep, in pixels. */
const RESERVED_WIDTHS: Record<PanelKind, number> = {
  thread: 690,
  post: 768,
  messageRequest: 1025,
  call: 550 + LISTS_WIDTH,
  guide: 896 + LISTS_WIDTH,
};

const KEYBOARD_STEP = 10;

interface ThreadPanelFrameProps {
  kind?: PanelKind;
  children: ReactNode;
}

/** Next to the channel, or over it when there isn't enough room for both. Its edge can be dragged. */
export const ThreadPanelFrame = ({ kind = 'thread', children }: ThreadPanelFrameProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const hasLists = useRenderWindow() === window;
  const maxWidth = useWindowWidth() - RESERVED_WIDTHS[kind] + (hasLists ? 0 : LISTS_WIDTH);
  const isFloating = maxWidth <= MIN_PANEL_WIDTH;

  const clamp = (width: number) => Math.max(Math.min(width, maxWidth), MIN_PANEL_WIDTH);
  const width = clamp(usePanelWidth(kind));

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button === 0) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = ({ currentTarget, pointerId, clientX }: PointerEvent<HTMLElement>) => {
    if (currentTarget.hasPointerCapture(pointerId)) {
      setPanelWidth(kind, clamp((frameRef.current?.getBoundingClientRect().right ?? 0) - clientX));
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const change = { ArrowLeft: KEYBOARD_STEP, ArrowRight: -KEYBOARD_STEP }[event.key];

    if (change) {
      event.preventDefault();
      setPanelWidth(kind, clamp(width + change));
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

      <div className={clsx(styles.panel, kind === 'messageRequest' && styles.request)}>{children}</div>
    </div>
  );
};
