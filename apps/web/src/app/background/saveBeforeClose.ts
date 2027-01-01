import { client } from '@/shared/lib/client';

/** Settings wait a while before they're saved, which can be too late. */
export const startSavingBeforeClose = () => {
  const save = () => client.settings.flush();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      void save();
    }
  });

  window.addEventListener('pagehide', () => void save());

  window.desktop?.window.onClose(save);
};
