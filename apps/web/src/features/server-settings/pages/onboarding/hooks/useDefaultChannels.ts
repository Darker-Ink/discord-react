import { useMemo } from 'react';
import { channelsDraft } from '@/features/server-settings/pages/onboarding/lib/channelsDraft';
import { useSavedOnboarding } from './useSavedOnboarding';

/** The ids of the channels and categories that every new member gets, with the changes. */
export const useDefaultChannels = (guildId: string) => {
  const { default_channel_ids: ids } = channelsDraft.useValues(useSavedOnboarding(guildId));

  return useMemo(() => new Set(ids), [ids]);
};
