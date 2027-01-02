import { isOverdue } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentMinute } from '@/shared/hooks/useCurrentMinute';

/** The reminders that the user didn't deal with in time. */
export const useOverdue = () => {
  // It's only to look again, nothing happens in the store when one is due.
  useCurrentMinute();

  return useClientStore('savedMessages', ({ saved }) => Object.values(saved).filter(isOverdue));
};
