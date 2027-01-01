import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AdvancedScrollerNone, type AdvancedScrollerHandle } from 'discord-mana';

/** How far the content fades, in pixels. */
const FADE_SIZE = 180;

/** An edge has faded all the way once this much is hidden behind it. */
const FULL_FADE_DISTANCE = 48;

/** Where the fade is how visible. A straight line would look like it stops too early. */
const FADE_CURVE = [
  [0, 0],
  [0.19, 0.262],
  [0.34, 0.459],
  [0.47, 0.618],
  [0.57, 0.722],
  [0.65, 0.806],
  [0.73, 0.874],
  [0.8, 0.925],
  [0.86, 0.958],
  [0.91, 0.979],
  [0.95, 0.992],
  [0.98, 0.998],
  [1, 1],
];

interface HiddenContent {
  above: number;
  below: number;
  height: number;
}

const createEdge = (hidden: number, toPosition: (offset: number) => number) => {
  const edgeAlpha = 1 - Math.min(FULL_FADE_DISTANCE, hidden) / FULL_FADE_DISTANCE;

  return FADE_CURVE.map(([position, alpha]) => {
    return `rgb(0 0 0 / ${edgeAlpha + alpha * (1 - edgeAlpha)}) ${toPosition(position * FADE_SIZE)}px`;
  });
};

const createMask = ({ above, below, height }: HiddenContent) => {
  const stops = [
    ...(above > 0 ? createEdge(above, (offset) => offset) : []),
    ...(below > 0 ? createEdge(below, (offset) => height - offset).reverse() : []),
  ];

  return stops.length > 0 ? `linear-gradient(to bottom, ${stops.join(', ')})` : undefined;
};

/** Fades its content out at the edges that hide more of it. */
export const FadingScroller = ({ className, children }: { className?: string; children: ReactNode }) => {
  const scrollerRef = useRef<AdvancedScrollerHandle>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState<HiddenContent>({ above: 0, below: 0, height: 0 });

  const measure = () => {
    const scroller = scrollerRef.current?.getScrollerNode();

    if (scroller) {
      const { scrollTop, scrollHeight, offsetHeight } = scroller;

      setHidden({
        above: Math.max(0, scrollTop),
        below: Math.max(0, scrollHeight - offsetHeight - scrollTop),
        height: offsetHeight,
      });
    }
  };

  useEffect(() => {
    const observer = new ResizeObserver(measure);

    observer.observe(contentRef.current!);
    observer.observe(scrollerRef.current!.getScrollerNode()!);

    return () => observer.disconnect();
  }, []);

  return (
    <AdvancedScrollerNone ref={scrollerRef} style={{ maskImage: createMask(hidden) }} onScroll={measure}>
      <div ref={contentRef} className={className}>
        {children}
      </div>
    </AdvancedScrollerNone>
  );
};
