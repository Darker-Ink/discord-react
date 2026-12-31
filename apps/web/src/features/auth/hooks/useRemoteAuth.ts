import type { RemoteAuth, RemoteAuthState } from '@discord-react/core';
import { useEffect, useRef, useState } from 'react';
import { client } from '@/shared/lib/client';
import { usePageVisible } from './usePageVisible';

/** A login with a QR code, for as long as the component is there. */
export const useRemoteAuth = () => {
  const [state, setState] = useState<RemoteAuthState>({ step: 'connecting' });
  const remoteAuth = useRef<RemoteAuth | null>(null);
  const isVisible = usePageVisible();

  // Nobody can scan a code in a background tab, so it doesn't connect again until the user is back.
  const isWanted = isVisible || state.step !== 'connecting';

  useEffect(() => {
    if (!isWanted) {
      return;
    }

    const connection = client.auth.connectRemoteAuth(setState);

    remoteAuth.current = connection;

    return () => connection.close();
  }, [isWanted]);

  return { state, restart: () => remoteAuth.current?.restart() };
};
