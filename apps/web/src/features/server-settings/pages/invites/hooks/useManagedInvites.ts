import type { ManagedInvite } from '@discord/core';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

const getInviterName = ({ inviter }: ManagedInvite) => (inviter?.username ?? '').toLowerCase();

const compareInviters = (a: ManagedInvite, b: ManagedInvite) => {
  const [first, second] = [getInviterName(a), getInviterName(b)];

  return first < second ? -1 : Number(first > second);
};

/** The invites of a server, or of one of its channels, by who made them. */
export const useManagedInvites = (guildId: string, channelId?: string) => {
  const [invites, setInvites] = useState<ManagedInvite[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    const request = channelId ? client.invites.getForChannel(channelId) : client.invites.getForGuild(guildId);

    request
      .then(
        (loaded) => isCurrent && setInvites(loaded),
        () => {},
      )
      .finally(() => isCurrent && setIsLoading(false));

    const remove = (code: string) => setInvites((current) => current.filter((invite) => invite.code !== code));

    const subscriptions = [
      client.subscribe('INVITE_REVOKED', ({ code }) => remove(code)),

      client.subscribe('INVITE_CREATED', ({ invite, channelId: createdIn }) => {
        if (channelId ? createdIn === channelId : invite.guild?.id === guildId) {
          remove(invite.code);
          setInvites((current) => [...current, invite]);
        }
      }),
    ];

    return () => {
      isCurrent = false;
      subscriptions.forEach((unsubscribe) => unsubscribe());
    };
  }, [guildId, channelId]);

  return { invites: invites.toSorted(compareInviters), isLoading };
};
