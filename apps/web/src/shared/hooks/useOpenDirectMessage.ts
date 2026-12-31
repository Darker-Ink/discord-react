import { useCallback } from 'react';
import { useLocation } from 'wouter';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

/** Goes to the DM with someone, and makes it when there's none. */
export const useOpenDirectMessage = () => {
  const [, navigate] = useLocation();

  return useCallback(
    async (userId: string) => navigate(getChannelPath(null, await client.channels.openDirectMessage(userId))),
    [navigate],
  );
};
