import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { getLinkToken } from '@/features/auth/lib/linkToken';

type LinkStatus = 'pending' | 'succeeded' | 'failed';

/** Sends the token of the address as soon as the page is open. */
export const useLinkRequest = (send: (token: string) => Promise<unknown>) => {
  const [token] = useState(getLinkToken);
  const [status, setStatus] = useState<LinkStatus>(token ? 'pending' : 'failed');

  const sendToken = useEffectEvent(send);

  // It only works once.
  const isSent = useRef(false);

  useEffect(() => {
    if (token && !isSent.current) {
      isSent.current = true;

      sendToken(token).then(
        () => setStatus('succeeded'),
        () => setStatus('failed'),
      );
    }
  }, [token]);

  return status;
};
