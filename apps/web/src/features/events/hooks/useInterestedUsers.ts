import { useEffect } from 'react';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import type { Person } from '@/shared/lib/names';

/** Loads the first 100. */
export const useInterestedUsers = ({ id }: ScheduledEvent, knownUsers: Person[] = []) => {
  const loaded = useClientStore('eventRsvps', ({ users }) => users[id]);
  const users = loaded?.value?.flatMap(({ user, member }) => (user ? [{ ...user, nick: member?.nick }] : []));

  useEffect(() => void client.scheduledEvents.loadUsers(id), [id]);

  return {
    users: users?.length ? users : knownUsers,
    isLoading: !users && !loaded?.error,
    hasFailed: Boolean(loaded?.error),
  };
};
