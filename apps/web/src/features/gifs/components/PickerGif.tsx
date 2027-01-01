import clsx from 'clsx';
import { Clickable } from 'discord-mana';
import { useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { getAnimatedSrc } from '@/features/gifs/lib/gifs';
import styles from './PickerGif.module.css';

/** One of them shows until the GIF is there. */
const COLORS = ['var(--premium-tier-1-purple)', 'var(--premium-tier-1-blue)', '#929afa'];

interface PickerGifProps {
  src: string;
  isVideo: boolean;
  label: string;
  style: CSSProperties & { height: number };

  /** The arrow keys are on it. */
  isFocused: boolean;

  /** Until the GIF is there. */
  color?: string;

  onClick: (event: MouseEvent) => void;

  /** Over the GIF. */
  children: ReactNode;
}

export const PickerGif = ({ src, isVideo, label, style, isFocused, color, onClick, children }: PickerGifProps) => {
  const [randomColor] = useState(() => COLORS[Math.floor(Math.random() * COLORS.length)]);
  const [isLoaded, setLoaded] = useState(false);

  return (
    <Clickable
      tabIndex={-1}
      aria-label={label}
      className={clsx(styles.tile, isFocused && styles.focused)}
      style={{ ...style, backgroundColor: isLoaded ? undefined : (color ?? randomColor) }}
      onClick={onClick}
    >
      {isVideo ? (
        <video
          className={clsx(styles.gif, !isLoaded && styles.hidden)}
          src={src}
          height={Math.floor(style.height)}
          autoPlay
          loop
          muted
          preload="auto"
          tabIndex={-1}
          onCanPlay={() => setLoaded(true)}
        />
      ) : (
        <img
          className={clsx(styles.gif, !isLoaded && styles.hidden)}
          src={getAnimatedSrc(src)}
          height={Math.floor(style.height)}
          alt=""
          onLoad={() => setLoaded(true)}
        />
      )}

      {children}
    </Clickable>
  );
};
