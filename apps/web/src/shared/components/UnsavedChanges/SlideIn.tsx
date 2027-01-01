import { animated, useTransition } from '@react-spring/web';
import { AccessibilityPreferencesContext } from 'discord-mana';
import { useContext, type ReactNode } from 'react';

const SPRING = { tension: 302.6, friction: 22 };
const JUMP_DURATION = 250;

interface SlideInProps {
  isShown: boolean;
  className?: string;
  children: ReactNode;
}

/** Slides in from below. Jumps up for a moment before it leaves. */
export const SlideIn = ({ isShown, className, children }: SlideInProps) => {
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);

  const transitions = useTransition(isShown, {
    from: { progress: 0 },
    enter: { progress: 1 },

    leave: () => async (next) => {
      if (!reducedMotion.enabled) {
        void next({ progress: 1.3 });
        await new Promise((resolve) => setTimeout(resolve, JUMP_DURATION));
      }

      await next({ progress: 0 });
    },

    config: SPRING,
    immediate: reducedMotion.enabled,
  });

  return transitions(
    ({ progress }, isVisible) =>
      isVisible && (
        <animated.div
          className={className}
          style={{
            opacity: progress,
            transform: reducedMotion.enabled ? undefined : progress.to((value) => `translateY(${(1 - value) * 150}%)`),
          }}
        >
          {children}
        </animated.div>
      ),
  );
};
