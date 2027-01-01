import { StreamDeleteReason } from '@discord/core';
import { voiceModals } from '@/features/voice/modals';
import { client } from '@/shared/lib/client';

/** Says once why a screen that the user wants to watch doesn't open. */
export const startWatchingFullStreams = () => {
  const shownKeys = new Set<string>();

  client.subscribe('STREAM_DELETE', ({ stream_key: streamKey, reason }) => {
    if (reason === StreamDeleteReason.StreamFull && !shownKeys.has(streamKey)) {
      shownKeys.add(streamKey);
      void voiceModals.streamFull.open();
    }
  });

  // There's room again.
  client.subscribe('STREAM_UPDATE', ({ stream_key: streamKey }) => void shownKeys.delete(streamKey));
  client.subscribe('READY', () => shownKeys.clear());
};
