import { clsx } from 'clsx';
import { Mask, MaskIDs, SQUIRCLE_PATH } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './StackedIcons.module.css';

const SIZES = { front: 48, back: 40 };

type Place = keyof typeof SIZES;

/** Apps are rounded, and servers have the shape they have in the server list. */
type Shape = 'rounded' | 'squircle';

interface FrameProps {
  place: Place;
  shape: Shape;
  children: ReactNode;
}

const Frame = ({ place, shape, children }: FrameProps) => {
  const size = SIZES[place];

  if (shape === 'rounded') {
    return <div className={clsx(styles.frame, styles.rounded, styles[place])}>{children}</div>;
  }

  return (
    <div className={clsx(styles.frame, styles[place])}>
      <Mask mask={MaskIDs.SQUIRCLE} width={size} height={size}>
        <div className={styles.squircle}>{children}</div>
      </Mask>

      <svg className={styles.border} width={size} height={size} viewBox="0 0 1 1">
        <path
          d={SQUIRCLE_PATH}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={1 / size}
          transform={`translate(${0.5 / size}, ${0.5 / size}) scale(${1 - 1 / size})`}
        />
      </svg>
    </div>
  );
};

interface StackedIconsProps {
  front: ReactNode;
  back?: ReactNode;
  shape?: Shape;
}

/** One or two pictures on top of each other, like the last apps that were connected. */
export const StackedIcons = ({ front, back, shape = 'rounded' }: StackedIconsProps) => (
  <div aria-hidden className={styles.container}>
    {back !== undefined && (
      <Frame place="back" shape={shape}>
        {back}
      </Frame>
    )}

    <Frame place="front" shape={shape}>
      {front}
    </Frame>
  </div>
);
