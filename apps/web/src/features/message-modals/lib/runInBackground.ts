import { showToast } from 'discord-mana';
import { errorMessage } from '@/features/modals';

/** For modals that close right away. When it fails a toast says why. */
export const runInBackground = (action: () => Promise<unknown>) => {
  action().catch((error: unknown) => {
    showToast({ text: errorMessage(error), variant: 'critical' });
  });
};
