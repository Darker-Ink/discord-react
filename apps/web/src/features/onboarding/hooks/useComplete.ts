import { useState } from 'react';
import { client } from '@/shared/lib/client';

/** Sends the answers. It stays busy after that, because the page closes once Discord handled them. */
export const useComplete = (guildId: string) => {
  const [isSending, setSending] = useState(false);

  const complete = async () => {
    setSending(true);

    try {
      void client.readStates.markQuestionsRead(guildId);
      await client.onboarding.complete(guildId);
    } catch {
      setSending(false);
    }
  };

  return { isSending, complete };
};
