import { AccessibilityPreferencesContext } from 'discord-mana';
import { useCallback, useContext, useEffect, useRef, type RefObject } from 'react';
import { shakeElement, type ShakeOptions } from '@/shared/lib/shake';

/** Shakes something for a moment, to say that it doesn't work like this. */
export const useShake = (
  ref: RefObject<HTMLElement | null>,
  { duration, strength }: ShakeOptions = { duration: 300, strength: 1.4 },
) => {
  const stopRef = useRef<(() => void) | undefined>(undefined);
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);

  useEffect(() => () => stopRef.current?.(), []);

  return useCallback(() => {
    if (ref.current && !reducedMotion.enabled) {
      stopRef.current?.();
      stopRef.current = shakeElement(ref.current, { duration, strength });
    }
  }, [ref, duration, strength, reducedMotion.enabled]);
};
