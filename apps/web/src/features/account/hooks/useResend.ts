import { useState } from 'react';
import { showToast } from 'discord-mana';
import { errorMessage } from '@/features/modals';

/** Sends something again and says how that went in a toast. */
export const useResend = (action: () => Promise<unknown>, successText: string) => {
  const [isSending, setIsSending] = useState(false);

  const resend = async () => {
    if (isSending) {
      return;
    }

    setIsSending(true);

    try {
      await action();
      showToast({ text: successText, variant: 'success' });
    } catch (error) {
      showToast({ text: errorMessage(error), variant: 'critical' });
    } finally {
      setIsSending(false);
    }
  };

  return { resend, isSending };
};
