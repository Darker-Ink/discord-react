import { useSpring } from '@react-spring/web';
import { AccessibilityPreferencesContext } from 'discord-mana';
import { useContext, useLayoutEffect, useRef } from 'react';

const SPRING = { mass: 0.1, friction: 20, tension: 300 };

/** Moves the thumb of the line next to the categories to the one that's active. */
export const useCategoryThumb = (index: number) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const previousIndexRef = useRef(-1);
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const [style, spring] = useSpring(() => ({ y: 0, height: 0, config: SPRING }));

  useLayoutEffect(() => {
    if (!trackRef.current || !anchorRef.current) {
      return;
    }

    const track = trackRef.current.getBoundingClientRect();
    const anchor = anchorRef.current.getBoundingClientRect();

    // It jumps to the first one.
    spring.start({
      y: anchor.y - track.y,
      height: anchor.height,
      immediate: previousIndexRef.current === -1 || reducedMotion.enabled,
    });

    previousIndexRef.current = index;
  }, [index, spring, reducedMotion.enabled]);

  return { trackRef, anchorRef, style };
};
