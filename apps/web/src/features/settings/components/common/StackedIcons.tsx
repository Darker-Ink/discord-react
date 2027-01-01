import { clsx } from 'clsx';
import { Mask, MaskIDs, SQUIRCLE_PATH } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './StackedIcons.module.css';

const FRONT_SIZE = 48;
const BACK_SIZE = 40;

interface StackedIconsProps {
  front: ReactNode;
  back?: ReactNode;

  /** The shape of servers. */
  isSquircle?: boolean;
}

interface FrameProps {
  children: ReactNode;
  className: string;
  size: number;
  isSquircle: boolean;
}

/** Half a pixel smaller on each side, so that the line isn't cut off. */
const SquircleBorder = ({ size }: { size: number }) => (
  <svg className={styles.border} width={size} height={size} viewBox="0 0 1 1">
    <path
      d={SQUIRCLE_PATH}
      fill="none"
      stroke="var(--border-subtle)"
      strokeWidth={1 / size}
      transform={`translate(${0.5 / size}, ${0.5 / size}) scale(${1 - 1 / size})`}
    />
  </svg>
);

const Frame = ({ children, className, size, isSquircle }: FrameProps) => (
  <div className={clsx(styles.frame, className, { [styles.rounded]: !isSquircle })}>
    {isSquircle ? (
      <>
        <Mask mask={MaskIDs.SQUIRCLE} width={size} height={size}>
          <div className={styles.squircle}>{children}</div>
        </Mask>

        <SquircleBorder size={size} />
      </>
    ) : (
      children
    )}
  </div>
);

/** One or two pictures on top of each other, like the last apps that were connected. */
export const StackedIcons = ({ front, back, isSquircle = false }: StackedIconsProps) => (
  <div aria-hidden className={styles.container}>
    {back !== undefined && (
      <Frame className={styles.back} size={BACK_SIZE} isSquircle={isSquircle}>
        {back}
      </Frame>
    )}

    <Frame className={styles.front} size={FRONT_SIZE} isSquircle={isSquircle}>
      {front}
    </Frame>
  </div>
);
