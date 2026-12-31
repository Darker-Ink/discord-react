import type { Channel } from '@discord-react/core';
import clsx from 'clsx';
import { useHasStatus } from '@/features/composer';
import styles from './BottomFade.module.css';

interface BottomFadeProps {
  channel: Channel;
  isAtEnd: boolean;
}

/** The messages fade out where the input starts. */
export const BottomFade = ({ channel, isAtEnd }: BottomFadeProps) => {
  const hasStatus = useHasStatus(channel);

  return <div className={clsx(styles.fade, hasStatus && styles.behindStatus, !isAtEnd && styles.scrolledUp)} />;
};
