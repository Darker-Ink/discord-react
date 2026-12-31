import { AccessibilityPreferencesContext, useListNavigator } from 'discord-mana';
import { useCallback, useContext, type RefObject } from 'react';

/** Arrow keys, Home and End go through the list. */
export const useListKeys = (scrollerRef: RefObject<HTMLElement | null>) => {
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);

  const scrollToStart = useCallback(async () => scrollerRef.current?.scrollTo({ top: 0 }), [scrollerRef]);

  const scrollToEnd = useCallback(async () => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight });
  }, [scrollerRef]);

  return useListNavigator({ id: 'guild-list', isEnabled: keyboardModeEnabled, scrollToStart, scrollToEnd });
};
