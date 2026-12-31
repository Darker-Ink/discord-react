import { useEffect, useState } from 'react';
import { getInterestedUsers } from '@/features/events/lib/actions';
import type { ScheduledEvent } from '@/features/events/lib/types';
import type { Person } from '@/shared/lib/userNames';

/** Loads the first 100. */
export const useInterestedUsers = (event: ScheduledEvent, knownUsers: Person[] = []) => {
  const [users, setUsers] = useState<Person[]>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    getInterestedUsers(event)
      .then((answers) => setUsers(answers.map(({ user, member }) => ({ ...user, nick: member?.nick }) as Person)))
      .catch(() => setHasFailed(true));
  }, [event]);

  return {
    users: users?.length ? users : knownUsers,
    isLoading: !users && !hasFailed,
    hasFailed,
  };
};
