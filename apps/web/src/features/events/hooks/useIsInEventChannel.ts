import type { ScheduledEvent } from '@/features/events/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';

export const useIsInEventChannel = ({ channel_id: channelId }: ScheduledEvent) => {
  return useClientStore('ownVoice', (voice) => channelId !== null && voice.channelId === channelId);
};
