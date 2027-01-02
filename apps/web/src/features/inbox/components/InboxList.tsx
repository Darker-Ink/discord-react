import type { AdvancedScrollerHandle } from 'discord-mana';
import clsx from 'clsx';
import type { ReactNode, Ref } from 'react';
import { NavigableScroller } from '@/shared/components/NavigableScroller';
import { useMessageGroupSpacing } from '@/shared/hooks/useMessageGroupSpacing';
import styles from './InboxList.module.css';

interface InboxListProps {
  /** For the arrow keys. */
  id: string;

  ref?: Ref<AdvancedScrollerHandle>;
  onScroll?: () => void;
  children: ReactNode;
}

/** A list of cards that the arrow keys move through. */
export const InboxList = (props: InboxListProps) => {
  const groupSpacing = useMessageGroupSpacing();

  return <NavigableScroller {...props} className={clsx(styles.list, `group-spacing-${groupSpacing}`)} />;
};
