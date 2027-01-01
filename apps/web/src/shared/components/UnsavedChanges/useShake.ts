import { AccessibilityPreferencesContext } from 'discord-mana';
import { useCallback, useContext, useEffect, useRef } from 'react';
import { shakeElement } from '@/shared/lib/shake';

const DURATION = 300;
const FIRST_STRENGTH = 1.4;
const MAX_STRENGTH = 15;

/** Shakes an element, more every time until `calm` is called. */
export const useShake = () => {
  const ref = useRef<HTMLDivElement>(null);
  const stopRef = useRef<(() => void) | undefined>(undefined);
  const strengthRef = useRef(FIRST_STRENGTH);
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);

  const calm = useCallback(() => {
    strengthRef.current = FIRST_STRENGTH;
  }, []);

  const shake = useCallback(() => {
    const strength = strengthRef.current;

    strengthRef.current = Math.min(strength + 2, MAX_STRENGTH);

    if (reducedMotion.enabled || !document.hasFocus() || !ref.current) {
      return;
    }

    stopRef.current?.();
    stopRef.current = shakeElement(ref.current, { duration: DURATION, strength });
  }, [reducedMotion.enabled]);

  useEffect(() => () => stopRef.current?.(), []);

  return { ref, shake, calm };
};
