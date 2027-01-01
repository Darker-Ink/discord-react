import { getEventUsersKey, RsvpResponse, type EventUser } from '@discord/core';
import { useEffect } from 'react';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The ones who are interested in all of them and didn't say no to this one, and those who only want this one. */
const mergeUsers = (series: EventUser[], occurrence: EventUser[]) => {
  const isInterested = ({ response }: EventUser) => response !== RsvpResponse.Uninterested;
  const uninterested = new Set(occurrence.filter((user) => !isInterested(user)).map((user) => user.user_id));

  const users = [...series.filter((user) => !uninterested.has(user.user_id)), ...occurrence.filter(isInterested)];

  return [...new Map(users.map((user) => [user.user_id, user])).values()];
};

/** Loads the first 100. */
export const useInterestedUsers = ({ id }: ScheduledEvent, occurrenceId: string | null) => {
  const key = getEventUsersKey(id, occurrenceId);
  const series = useClientStore('eventRsvps', ({ users }) => users[id]);
  const occurrence = useClientStore('eventRsvps', ({ users }) => users[key]);

  useEffect(() => void client.scheduledEvents.loadUsers(id, occurrenceId), [id, occurrenceId]);

  return {
    users: mergeUsers(series?.value ?? [], (occurrenceId && occurrence?.value) || []),
    isLoading: !occurrence || occurrence.isLoading,
    hasFailed: Boolean(occurrence?.error),
  };
};
