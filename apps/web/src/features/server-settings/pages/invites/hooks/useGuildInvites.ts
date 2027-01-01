import type { ManagedInvite } from '@discord/core';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

const getInviterName = ({ inviter }: ManagedInvite) => (inviter?.username ?? '').toLowerCase();

const compareInviters = (a: ManagedInvite, b: ManagedInvite) => {
  const [first, second] = [getInviterName(a), getInviterName(b)];

  return first < second ? -1 : Number(first > second);
};

/** The server's invites by who made them. Empty until they're loaded. */
export const useGuildInvites = (guildId: string) => {
  const [invites, setInvites] = useState<ManagedInvite[]>([]);

  useEffect(() => {
    let isCurrent = true;

    client.invites.getForGuild(guildId).then(
      (loaded) => isCurrent && setInvites(loaded),
      () => {},
    );

    const remove = (code: string) => setInvites((current) => current.filter((invite) => invite.code !== code));

    const subscriptions = [
      client.subscribe('INVITE_REVOKED', ({ code }) => remove(code)),

      client.subscribe('INVITE_CREATED', ({ invite }) => {
        if (invite.guild?.id === guildId) {
          remove(invite.code);
          setInvites((current) => [...current, invite]);
        }
      }),
    ];

    return () => {
      isCurrent = false;
      subscriptions.forEach((unsubscribe) => unsubscribe());
    };
  }, [guildId]);

  return invites.toSorted(compareInviters);
};
