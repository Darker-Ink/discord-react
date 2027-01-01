import type { Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The user's own shared screen, and the ones that they watch. */
export const useStreamsOf = ({ id }: Channel) => {
  const userId = useClientStore('ownVoice', (voice) => voice.userId);
  const focusedId = useClientStore('callParticipants', ({ calls }) => calls[id]?.focusedId);
  const streams = useClientStore('streams', (state) => state.streams);
  const active = Object.entries(streams).filter(([, { state }]) => state !== 'ended');
  const watched = active.filter(([, { ownerId }]) => ownerId !== userId);

  return {
    ownKey: active.find(([, { ownerId }]) => ownerId === userId)?.[0],

    /** Without the only one that the user looks at already, because the call screen has a button for that. */
    watched: (watched.length === 1 && watched[0][0] === focusedId ? [] : watched).map(([key, { ownerId }]) => ({
      key,
      ownerId,
    })),
  };
};
