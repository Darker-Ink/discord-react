import { getApplicantListId, type GuildJoinRequest, type JoinRequestStatus } from '@discord/core';
import { useCallback, useEffect, useMemo } from 'react';
import { useApplicationsView } from '@/features/members/lib/applications';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const NO_IDS: string[] = [];

/** The applications with a status, in the order that was picked. */
export const useApplications = (guildId: string, status: JoinRequestStatus) => {
  const { isOldestFirst = false } = useApplicationsView(guildId);
  const listId = getApplicantListId(guildId, status);
  const ids = useClientStore('applicants', ({ lists }) => lists[listId] ?? NO_IDS);
  const requests = useClientStore('applicants', (state) => state.requests);
  const isLoading = useClientStore('applicants', ({ loading }) => listId in loading);

  const sorted = useMemo(() => {
    const known = ids.flatMap((id): GuildJoinRequest[] => (requests[id] ? [requests[id]] : []));

    return isOldestFirst ? known : known.reverse();
  }, [ids, requests, isOldestFirst]);

  const loadMore = useCallback(() => {
    void client.applicants.load(guildId, status, { isOldestFirst }).catch(() => undefined);
  }, [guildId, status, isOldestFirst]);

  useEffect(loadMore, [loadMore]);

  return { requests: sorted, isLoading, loadMore };
};
