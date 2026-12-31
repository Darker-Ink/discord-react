import { useEffect, useState } from 'react';
import type { APIExtendedInvite } from 'discord-api-types/v10';
import { errorMessage } from '@/features/modals';
import { fetchInvites, revokeInvite } from '@/features/invites/lib/actions';

/** The invites of a channel. They're loaded when they aren't passed in. */
export const useChannelInvites = (channelId: string, known?: APIExtendedInvite[]) => {
  const [invites, setInvites] = useState(known);
  const [error, setError] = useState<string>();
  const needsInvites = known === undefined;

  useEffect(() => {
    if (!needsInvites) {
      return;
    }

    let isCurrent = true;

    fetchInvites(channelId).then(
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
      await revokeInvite(code);
      setInvites((current) => current?.filter((invite) => invite.code !== code));
    } catch (caught) {
      setError(errorMessage(caught));
    }
  };

  return { invites, error, revoke };
};
