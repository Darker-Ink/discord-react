import { ScrollerThin } from 'discord-mana';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useScrollMemory } from '@/features/discovery/hooks/useScrollMemory';
import styles from './DiscoveryPanel.module.css';

interface DiscoveryPanelProps {
  /** Names it for the scroll position, that is the same again after going back to the page. */
  id: string;

  /** What fills the top, under the header. */
  banner: ReactNode;

  onScroll: (scrollTop: number) => void;
  children: ReactNode;
}

/** The content of a tab, with a banner on top. */
export const DiscoveryPanel = ({ id, banner, onScroll, children }: DiscoveryPanelProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useScrollMemory(id, ref);

  // The tab before this could be scrolled.
  useLayoutEffect(() => onScroll(ref.current?.scrollTop ?? 0), [id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ScrollerThin ref={ref} className={styles.scroller} onScroll={(event) => onScroll(event.currentTarget.scrollTop)}>
      {banner}

      <section className={styles.section}>
        <div className={styles.content}>{children}</div>
      </section>
    </ScrollerThin>
  );
};
