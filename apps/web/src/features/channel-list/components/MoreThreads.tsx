import type { Channel } from '@discord/core';
import { Popout } from 'discord-mana';
import { useRef } from 'react';
import { useMoreThreads } from '@/features/channel-list/hooks/useMoreThreads';
import styles from './MoreThreads.module.css';
import { MoreThreadsPopout } from './MoreThreadsPopout';

const DISTANCE = 17;

interface MoreThreadsProps {
  channel: Channel;
  onClose: () => void;
}

/** A popout next to the row it's in, with the open threads that aren't in the list. Nothing when there are none. */
export const MoreThreads = ({ channel, onClose }: MoreThreadsProps) => {
  const rowRef = useRef<HTMLSpanElement>(null);
  const threads = useMoreThreads(channel);

  return (
    threads.length > 0 && (
      <Popout
        shouldShow
        targetElementRef={rowRef}
        position="right"
        spacing={DISTANCE}
        onRequestClose={onClose}
        renderPopout={() => <MoreThreadsPopout channel={channel} threads={threads} onClose={onClose} />}
      >
        {() => <span ref={rowRef} className={styles.target} />}
      </Popout>
    )
  );
};
