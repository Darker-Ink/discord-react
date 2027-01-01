import { isSpeaking } from '@discord/core';
import { useEffect, useMemo, useState } from 'react';
import { createPlaces, getRow, SPOKEN_TIMEOUT } from '@/features/call/lib/rowParticipants';
import type { TileParticipant } from '@/features/call/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Who's in the row next to the large tile. It changes with who talks. */
export const useRow = (participants: TileParticipant[], width: number) => {
  const speaking = useClientStore('speaking', (state) => state);
  const ownUserId = useClientStore('ownVoice', ({ userId }) => userId);
  const [places] = useState(createPlaces);
  const [time, setTime] = useState(0);

  // Someone who was quiet for long enough makes room.
  useEffect(() => {
    const timer = setTimeout(() => setTime(Date.now()), SPOKEN_TIMEOUT);

    return () => clearTimeout(timer);
  }, [participants, speaking]);

  const row = useMemo(
    () =>
      getRow({
        participants,
        ownUserId,
        width,
        isSpeaking: (userId) => isSpeaking(speaking, userId),
        places,
      }),

    // eslint-disable-next-line react-hooks/exhaustive-deps -- the time only says that it may be different now.
    [participants, ownUserId, width, speaking, places, time],
  );

  useEffect(() => places.save(row), [places, row]);

  return row;
};
