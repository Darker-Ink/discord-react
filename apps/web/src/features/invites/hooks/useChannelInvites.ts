import { useEffect, useState } from 'react';
import type { ManagedInvite } from '@discord-react/core';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** The invites of a channel. They're loaded when they aren't passed in. */
export const useChannelInvites = (channelId: string, known?: ManagedInvite[]) => {
  const [invites, setInvites] = useState(known);
  const [error, setError] = useState<string>();
  const needsInvites = known === undefined;

  useEffect(() => {
    if (!needsInvites) {
      return;
    }

    let isCurrent = true;

    client.invites.getForChannel(channelId).then(
      (loaded) => isCurrent && setInvites(loaded),
      (caught) => isCurrent && setError(errorMessage(caught)),
    );

    return () => {
      isCurrent = false;
    };
  }, [channelId, needsInvites]);

  const revoke = async (code: string) => {
    setError(undefined);

    try {
      await client.invites.revoke(code);
      setInvites((current) => current?.filter((invite) => invite.code !== code));
    } catch (caught) {
      setError(errorMessage(caught));
    }
  };

  return { invites, error, revoke };
};
