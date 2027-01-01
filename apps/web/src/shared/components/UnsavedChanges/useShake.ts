import { AccessibilityPreferencesContext } from 'discord-mana';
import { useCallback, useContext, useEffect, useRef } from 'react';

const DURATION = 300;
const FIRST_STRENGTH = 1.4;
const MAX_STRENGTH = 15;

const getOffset = (strength: number) => `${(Math.random() * 2 - 1) * strength}px`;

/** Shakes an element, more every time until `calm` is called. */
export const useShake = () => {
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const strengthRef = useRef(FIRST_STRENGTH);
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);

  const calm = useCallback(() => {
    strengthRef.current = FIRST_STRENGTH;
  }, []);

  const shake = useCallback(() => {
    const strength = strengthRef.current;

    strengthRef.current = Math.min(strength + 2, MAX_STRENGTH);

    if (reducedMotion.enabled || !document.hasFocus()) {
      return;
    }

    const end = performance.now() + DURATION;
    let isMoving = false;

    const move = () => {
      const isOver = performance.now() >= end;

      if (!ref.current) {
        return;
      }

      // Every second frame is enough to look like shaking.
      isMoving = !isMoving;

      if (isOver) {
        ref.current.style.transform = '';
      } else if (isMoving) {
        ref.current.style.transform = `translate(${getOffset(strength)}, ${getOffset(strength)})`;
      }

      if (!isOver) {
        frameRef.current = requestAnimationFrame(move);
      }
    };

    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(move);
  }, [reducedMotion.enabled]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  return { ref, shake, calm };
};
