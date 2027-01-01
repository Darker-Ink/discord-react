import { useCallback, useContext, useRef } from 'react';
import {
  AccessibilityPreferencesContext,
  useListNavigator,
  useMergeRefs,
  type AdvancedScrollerHandle,
  type ListScrollerHandle,
} from 'discord-mana';

const FOCUSED_ITEM_PADDING = 80;

/** Lets the arrow keys, Home and End move through a long list, which scrolls along. Give `setList` to the list as its ref. */
export const useScrollerListNavigator = <
  Handle extends ListScrollerHandle | AdvancedScrollerHandle = ListScrollerHandle,
>(
  id: string,
) => {
  const listRef = useRef<Handle>(null);
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);

  const setFocus = useCallback((selector: string) => {
    const node = listRef.current?.getScrollerNode()?.querySelector<HTMLElement>(selector);

    if (node) {
      node.focus();
      listRef.current?.scrollIntoViewNode({ node, padding: FOCUSED_ITEM_PADDING });
    }
  }, []);

  const scrollTo = useCallback(
    (to: number) =>
      new Promise<void>((resolve) => {
        if (listRef.current) {
          listRef.current.scrollTo({ to, callback: () => requestAnimationFrame(() => resolve()) });
        } else {
          resolve();
        }
      }),
    [],
  );

  const scrollToStart = useCallback(() => scrollTo(0), [scrollTo]);
  const scrollToEnd = useCallback(() => scrollTo(Number.MAX_SAFE_INTEGER), [scrollTo]);

  const navigator = useListNavigator({ id, isEnabled: keyboardModeEnabled, setFocus, scrollToStart, scrollToEnd });
  const setContainer = useMergeRefs(navigator.containerProps.ref);

  const setList = useCallback(
    (list: Handle | null) => {
      listRef.current = list;
      setContainer(list?.getScrollerNode() ?? null);
    },
    [setContainer],
  );

  return { navigator, listRef, setList };
};
