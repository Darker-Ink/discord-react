import { AccessibilityPreferencesContext } from 'discord-mana';
import { useCallback, useContext, useEffect, useRef } from 'react';
import { shakeElement } from '@/shared/lib/shake';

/** Shakes the whole window for a moment, when something can't be sent like this. */
export const useShakeApp = () => {
  const stopRef = useRef<(() => void) | undefined>(undefined);
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);

  useEffect(() => () => stopRef.current?.(), []);

  return useCallback(() => {
    const root = document.getElementById('root');

    if (root && !reducedMotion.enabled) {
      stopRef.current?.();
      stopRef.current = shakeElement(root, { duration: 200, strength: 2 });
    }
  }, [reducedMotion.enabled]);
};
