import { intl, t } from '@discord-react/intl';
import type { RefObject } from 'react';
import { useHiddenMentions } from '@/features/guild-list/hooks/useHiddenMentions';
import { UnreadBar } from '@/shared/components/UnreadBar';
import styles from './HiddenMentions.module.css';

const BARS = [
  { position: 'top', side: 'above' },
  { position: 'bottom', side: 'below' },
] as const;

/** The red bars at the edges of the list. */
export const HiddenMentions = ({ scrollerRef }: { scrollerRef: RefObject<HTMLElement | null> }) => {
  const { hidden, scrollTo } = useHiddenMentions(scrollerRef);

  return (
    <div className={styles.bars}>
      {BARS.map(({ position, side }) => (
        <UnreadBar
          key={side}
          position={position}
          isShown={hidden[side]}
          mentionCount={1}
          text={intl.string(t.NEW)}
          onClick={() => scrollTo(side)}
          className={styles.bar}
        />
      ))}
    </div>
  );
};
