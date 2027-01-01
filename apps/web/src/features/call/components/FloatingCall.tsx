import { useWindowHeight, useWindowWidth } from '@/shared/hooks/useWindowSize';
import { useEffect } from 'react';
import { useFloatingChannel } from '@/features/call/hooks/useFloatingChannel';
import { setFloatingWindow, useFloatingWindow, WINDOW_WIDTHS } from '@/features/call/lib/floatingWindows';
import { client } from '@/shared/lib/client';
import { CornerFrame } from './CornerFrame';
import { FloatingCallView } from './FloatingCallView';
import styles from './FloatingCall.module.css';

/** In pixels. The lists and the message box stay free. */
const EDGES = { top: 80, bottom: 132, left: 80, right: 80 };

/** The user's call in a small window, while they look at something else. */
export const FloatingCall = () => {
  const channel = useFloatingChannel();
  const { corner, width } = useFloatingWindow('call');
  const space = { width: useWindowWidth(), height: useWindowHeight() };
  const isOpen = channel !== undefined;

  useEffect(() => {
    client.voice.setPictureInPicture(isOpen);
  }, [isOpen]);

  return (
    channel && (
      <div className={styles.layer}>
        <CornerFrame
          corner={corner}
          width={width}
          minWidth={WINDOW_WIDTHS.call.min}
          maxWidth={WINDOW_WIDTHS.call.max}
          space={space}
          edges={EDGES}
          onCornerChange={(next) => setFloatingWindow('call', { corner: next })}
          onWidthChange={(next) => setFloatingWindow('call', { width: next })}
        >
          <FloatingCallView key={channel.id} channel={channel} width={width} />
        </CornerFrame>
      </div>
    )
  );
};
