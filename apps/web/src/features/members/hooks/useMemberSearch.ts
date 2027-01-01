import { createMemberSearch } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const NOT_OPEN = createMemberSearch();

/** What the table of a server shows. */
export const useMemberSearch = (guildId: string) => {
  return useClientStore('memberSearches', ({ searches }) => searches[guildId]) ?? NOT_OPEN;
};

/** Loads the table, and hears about changes of everyone in the server while it's open. */
export const useOpenMemberSearch = (guildId: string) => {
  useEffect(() => {
    void client.memberSearch.open(guildId);

    return client.subscriptions.watchMemberUpdates(guildId);
  }, [guildId]);
};
