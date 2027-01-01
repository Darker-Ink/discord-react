import type { CallScreen } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

const EMPTY: CallScreen = { participants: [], focusedId: null };

/** Everyone in a call and who's large. It's empty for channels that aren't open. */
export const useCall = (channelId: string): CallScreen => {
  return useClientStore('callParticipants', ({ calls }) => calls[channelId] ?? EMPTY);
};
