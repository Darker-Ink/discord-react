import { useEffect } from 'react';
import { authModals } from '@/features/auth/modals';

/** Opens the login with a token on Alt+T. Nothing on the screen says so. */
export const useTokenLoginShortcut = () => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { code, altKey, ctrlKey, metaKey, shiftKey, repeat } = event;

      // By the place of the key, because Alt types another letter on a Mac. Windows sends AltGr as Ctrl and Alt.
      if (code !== 'KeyT' || !altKey || ctrlKey || metaKey || shiftKey) {
        return;
      }

      event.preventDefault();

      if (!repeat) {
        void authModals.tokenLogin.open();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};
