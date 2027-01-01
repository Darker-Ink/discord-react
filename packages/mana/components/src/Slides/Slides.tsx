import { Children, useContext, useEffect, useEffectEvent, useState, type ReactElement, type ReactNode } from 'react';
import { animated } from '@react-spring/web';
import clsx from 'clsx';
import { AccessibilityPreferencesContext } from '../AccessibilityPreferences';
import { useElementSize, useSpring, useTransition } from '../hooks';
import styles from './Slides.module.css';

const SPRING_CONFIG = { mass: 1, tension: 300, friction: 28, clamp: true };

export interface SlideProps {
  id: string;
  children?: ReactNode;
}

// Only read by Slides, which renders the children itself.
export const Slide = (_props: SlideProps) => null;

Slide.displayName = 'Slide';

export interface SlidesProps {
  activeSlide: string;
  width: number | string;
  // Keeps the middle of a slide in place while the height changes, and not its top. On unless it's turned off.
  centered?: boolean;
  // Called when a slide has finished moving in, e.g. to focus its first input.
  onSlideReady?: (id: string) => void;
  // One `Slide` for each.
  children: ReactNode;
}

// Shows one slide at a time and animates to its height. A later slide comes in from the right, an
// earlier one from the left; reduced motion fades instead.
export const Slides = ({ activeSlide, width, centered = true, onSlideReady, children }: SlidesProps) => {
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const slides = Children.toArray(children) as ReactElement<SlideProps>[];
  const indexOf = (id: string) => slides.findIndex((slide) => slide.props.id === id);

  // 1 when going to a later slide, -1 when going back, 0 for the first one.
  const [move, setMove] = useState({ slide: activeSlide, direction: 0 });

  if (move.slide !== activeSlide) {
    setMove({ slide: activeSlide, direction: Math.sign(indexOf(activeSlide) - indexOf(move.slide)) });
  }

  const { ref: activeRef, height = 0 } = useElementSize(activeSlide);
  const motion = move.direction === 0 ? 'animate-never' : 'respect-motion-settings';
  const offset = centered ? '-50%' : '0';
  const size = useSpring({ height, config: SPRING_CONFIG }, motion);

  const transitions = useTransition(
    activeSlide,
    {
      from: { position: move.direction },
      enter: { position: 0 },
      leave: { position: -move.direction },
      config: SPRING_CONFIG,
      onRest: (_result: unknown, _controller: unknown, id: string) => id === activeSlide && onSlideReady?.(id),
    },
    motion,
  );

  // The first slide doesn't move, so it never comes to rest.
  const announceFirstSlide = useEffectEvent(() => {
    onSlideReady?.(activeSlide);
  });

  useEffect(() => announceFirstSlide(), []);

  return (
    <animated.div className={styles.slides} style={{ width, height: size.height.to(Math.round) }}>
      {transitions(({ position }, id) => (
        <animated.div
          ref={id === activeSlide ? activeRef : null}
          className={clsx(styles.slide, { [styles.centered]: centered })}
          inert={id !== activeSlide}
          style={
            reducedMotion.enabled
              ? { opacity: position.to((value) => 1 - Math.abs(value)), transform: `translate3d(0, ${offset}, 0)` }
              : // Also at rest it's a transform, which keeps dropdowns inside of the slide.
                { transform: position.to((value) => `translate3d(${value * 100}%, ${offset}, 0)`) }
          }
        >
          {slides.find((slide) => slide.props.id === id)?.props.children}
        </animated.div>
      ))}
    </animated.div>
  );
};

Slides.displayName = 'Slides';
