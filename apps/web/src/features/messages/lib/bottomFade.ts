import clsx from 'clsx';
import styles from './bottomFade.module.css';

interface BottomFadeOptions {
  /** See `useHasStatus`. */
  hasStatus: boolean;

  isAtEnd: boolean;
}

/** The messages fade out where the input starts. With a color theme the scroller does it, and otherwise the overlay. */
export const getBottomFade = ({ hasStatus, isAtEnd }: BottomFadeOptions) => {
  const length = clsx(hasStatus && styles.behindStatus, !isAtEnd && styles.scrolledUp);

  return { scroller: clsx(styles.masked, length), overlay: clsx(styles.overlay, length) };
};
