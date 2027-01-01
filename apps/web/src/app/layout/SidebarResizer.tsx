import { intl, t } from '@discord-react/intl';
import type { KeyboardEvent, PointerEvent } from 'react';
import styles from './SidebarResizer.module.css';
import {
  MAX_SIDEBAR_WIDTH,
  MIN_SIDEBAR_WIDTH,
  resetSidebarWidth,
  setSidebarWidth,
  useSidebarWidth,
} from './sidebarWidth';

const KEYBOARD_STEP = 10;

const handlePointerDown = ({ currentTarget, pointerId }: PointerEvent<HTMLElement>) => {
  currentTarget.setPointerCapture(pointerId);
};

const handlePointerMove = ({ currentTarget, pointerId, clientX }: PointerEvent<HTMLElement>) => {
  if (currentTarget.hasPointerCapture(pointerId)) {
    setSidebarWidth(clientX);
  }
};

/** The edge between the lists and the page. Drag it, or use the arrow keys. A double click resets it. */
export const SidebarResizer = () => {
  const width = useSidebarWidth();

  const handleKeyDown = (event: KeyboardEvent) => {
    const widths: Record<string, number> = {
      ArrowLeft: width - KEYBOARD_STEP,
      ArrowRight: width + KEYBOARD_STEP,
      Home: MIN_SIDEBAR_WIDTH,
      End: MAX_SIDEBAR_WIDTH,
    };

    const next = widths[event.key];

    if (next !== undefined) {
      event.preventDefault();
      setSidebarWidth(next);
    }
  };

  return (
    <div
      className={styles.handle}
      role="separator"
      tabIndex={0}
      aria-label={intl.string(t.RESIZE_SIDEBAR)}
      aria-orientation="vertical"
      aria-valuemin={MIN_SIDEBAR_WIDTH}
      aria-valuemax={MAX_SIDEBAR_WIDTH}
      aria-valuenow={width}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onDoubleClick={resetSidebarWidth}
      onKeyDown={handleKeyDown}
    />
  );
};
