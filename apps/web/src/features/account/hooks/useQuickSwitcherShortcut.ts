import { useEffect } from 'react';
import { openQuickSwitcher } from '@/features/account/lib/openQuickSwitcher';

/** Ctrl or Cmd and K. Once it's open it handles the keys itself. */
export const useQuickSwitcherShortcut = () => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut = (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey;

      if (isShortcut && event.key.toLowerCase() === 'k' && !event.defaultPrevented) {
        event.preventDefault();
        void openQuickSwitcher();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};
