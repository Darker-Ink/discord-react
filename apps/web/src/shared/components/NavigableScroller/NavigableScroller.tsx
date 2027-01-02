import {
  AdvancedScrollerThin,
  ListNavigatorContainer,
  ListNavigatorProvider,
  useMergeRefs,
  type AdvancedScrollerHandle,
} from 'discord-mana';
import type { ReactNode, Ref } from 'react';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';

interface NavigableScrollerProps {
  /** For the arrow keys. */
  id: string;

  ref?: Ref<AdvancedScrollerHandle>;
  className?: string;
  onScroll?: () => void;
  children: ReactNode;
}

/** A list whose items, the ones with `useListItem`, the arrow keys move through. */
export const NavigableScroller = ({ id, ref, ...rest }: NavigableScrollerProps) => {
  const { navigator, setList } = useScrollerListNavigator<AdvancedScrollerHandle>(id);
  const setRef = useMergeRefs(setList, ref);

  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListNavigatorContainer>
        {({ ref: _ref, ...props }) => <AdvancedScrollerThin {...props} {...rest} ref={setRef} />}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};
