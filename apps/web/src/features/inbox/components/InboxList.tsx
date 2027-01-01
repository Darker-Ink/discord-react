import {
  AdvancedScrollerThin,
  ListNavigatorContainer,
  ListNavigatorProvider,
  useMergeRefs,
  type AdvancedScrollerHandle,
} from 'discord-mana';
import clsx from 'clsx';
import type { ReactNode, Ref } from 'react';
import { useMessageGroupSpacing } from '@/shared/hooks/useMessageGroupSpacing';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';
import styles from './InboxList.module.css';

interface InboxListProps {
  /** For the arrow keys. */
  id: string;

  ref?: Ref<AdvancedScrollerHandle>;
  onScroll?: () => void;
  children: ReactNode;
}

/** A list of cards that the arrow keys move through. */
export const InboxList = ({ id, ref, onScroll, children }: InboxListProps) => {
  const { navigator, setList } = useScrollerListNavigator<AdvancedScrollerHandle>(id);
  const setRef = useMergeRefs(setList, ref);
  const groupSpacing = useMessageGroupSpacing();

  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListNavigatorContainer>
        {({ ref: _ref, ...props }) => (
          <AdvancedScrollerThin
            {...props}
            ref={setRef}
            className={clsx(styles.list, `group-spacing-${groupSpacing}`)}
            onScroll={onScroll}
          >
            {children}
          </AdvancedScrollerThin>
        )}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};
