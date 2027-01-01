import { useState } from 'react';
import { acceptRequest, ignoreRequest } from '@/features/message-requests/lib/requestActions';

export type Answer = 'accept' | 'ignore';

/** The pending answer stays after it worked, so the buttons keep loading until the request is gone. */
export const useRequestAnswer = (channelId: string, onAnswer?: (answer: Answer) => void) => {
  const [pending, setPending] = useState<Answer | null>(null);

  const answer = async (kind: Answer) => {
    setPending(kind);

    const hasWorked = await (kind === 'accept' ? acceptRequest(channelId, false) : ignoreRequest(channelId));

    if (hasWorked) {
      onAnswer?.(kind);
    } else {
      setPending(null);
    }
  };

  return { pending, answer };
};
