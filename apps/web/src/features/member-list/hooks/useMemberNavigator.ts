import { getListContainerProps, useJumpSectionProps, useListNavigator, type ListScrollerHandle } from 'discord-mana';
import { useCallback, useRef } from 'react';

type ScrollerHandle = Pick<ListScrollerHandle, 'getScrollerNode'>;

/** The list hears about the scroll in the next frame, and has drawn the rows in the one after it. */
const waitForRows = () => {
  return new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
};

/** Lets the arrow keys go through a scroller with `MemberRow`s. Turn it on once the scroller is there. */
export const useMemberNavigator = <Handle extends ScrollerHandle>(channelId: string, isEnabled: boolean) => {
  const scrollerRef = useRef<Handle>(null);
  const jumpSectionProps = useJumpSectionProps();

  const scrollTo = (getTop: (scroller: HTMLElement) => number) => {
    const scroller = scrollerRef.current?.getScrollerNode();

    scroller?.scrollTo({ top: getTop(scroller) });

    return waitForRows();
  };

  const navigator = useListNavigator({
    id: `members-${channelId}`,
    isEnabled,
    scrollToStart: () => scrollTo(() => 0),
    scrollToEnd: () => scrollTo(({ scrollHeight }) => scrollHeight),
  });

  const { ref: containerRef, ...containerProps } = getListContainerProps(navigator);

  const setScroller = useCallback(
    (handle: Handle | null) => {
      scrollerRef.current = handle;
      containerRef.current = handle?.getScrollerNode() ?? null;
    },
    [containerRef],
  );

  return { navigator, scrollerRef, scrollerProps: { ...containerProps, ...jumpSectionProps, ref: setScroller } };
};
