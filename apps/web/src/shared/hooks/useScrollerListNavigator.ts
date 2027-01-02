import { useCallback, useContext, useEffect, useRef } from 'react';
import {
  AccessibilityPreferencesContext,
  getListContainerProps,
  useJumpSectionProps,
  useListNavigator,
  useMergeRefs,
  type AdvancedScrollerHandle,
  type ListScrollerHandle,
  type UseListNavigatorOptions,
} from 'discord-mana';

const FOCUSED_ITEM_PADDING = 80;

interface Options extends Pick<UseListNavigatorOptions, 'preserveFocusPosition' | 'onNavigateNextAtEnd'> {
  isEnabled?: boolean;

  /** Where the arrow keys start, like the row that's open. */
  startId?: string | null;

  /** Kept between the item and the edge of the list, in pixels. */
  padding?: number;
}

/** Lets the arrow keys, Home and End move through a long list, which scrolls along. Give `setList` to the list as its ref. */
export const useScrollerListNavigator = <
  Handle extends ListScrollerHandle | AdvancedScrollerHandle = ListScrollerHandle,
>(
  id: string,
  { isEnabled = true, startId = null, padding = FOCUSED_ITEM_PADDING, ...options }: Options = {},
) => {
  const listRef = useRef<Handle>(null);
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);

  const setFocus = useCallback(
    (selector: string) => {
      const node = listRef.current?.getScrollerNode()?.querySelector<HTMLElement>(selector);

      if (node) {
        node.focus();
        listRef.current?.scrollIntoViewNode({ node, padding });
      }
    },
    [padding],
  );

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

  const navigator = useListNavigator({
    ...options,
    id,
    isEnabled: isEnabled && keyboardModeEnabled,
    setFocus,
    scrollToStart,
    scrollToEnd,
  });

  const { setFocus: setStart } = navigator;

  useEffect(() => {
    if (startId !== null) {
      setStart(startId);
    }
  }, [startId, setStart]);

  const jumpSectionProps = useJumpSectionProps();
  const { role: _role, ref: containerRef, ...containerProps } = getListContainerProps(navigator);
  const setContainer = useMergeRefs(containerRef);

  const setList = useCallback(
    (list: Handle | null) => {
      listRef.current = list;
      setContainer(list?.getScrollerNode() ?? null);
    },
    [setContainer],
  );

  // F6 goes to it. Give these to the list too, or use `ListNavigatorContainer`.
  const scrollerProps = { ...containerProps, ...jumpSectionProps };

  return { navigator, listRef, setList, scrollerProps };
};
