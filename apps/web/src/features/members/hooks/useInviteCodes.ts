import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** From the last time, so they don't have to load first. */
const known = new Map<string, string[]>();

/** The server's invites, newest first. */
export const useInviteCodes = (guildId: string) => {
  const [codes, setCodes] = useState(() => known.get(guildId) ?? []);

  useEffect(() => {
    let isCurrent = true;

    const load = async () => {
      const invites = await client.invites.getForGuild(guildId);

      const sorted = invites
        .toSorted((a, b) => Date.parse(b.created_at ?? '') - Date.parse(a.created_at ?? ''))
        .map(({ code }) => code);

      known.set(guildId, sorted);

      if (isCurrent) {
        setCodes(sorted);
      }
    };

    void load().catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [guildId]);

  return codes;
};
