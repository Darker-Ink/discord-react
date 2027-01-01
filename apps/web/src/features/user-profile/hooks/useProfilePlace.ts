import { useRef, useState } from 'react';
import { client } from '@/shared/lib/client';

/** Goes from one of the user's profiles to another. What's shown only changes once the other one is there. */
export const useProfilePlace = (userId: string, initialGuildId: string | null) => {
  const [guildId, setGuildId] = useState(initialGuildId);
  const [selectedId, setSelectedId] = useState(initialGuildId);
  const [isLoading, setLoading] = useState(false);
  const latestId = useRef(initialGuildId);

  const load = async (id: string | null) => {
    latestId.current = id;
    setSelectedId(id);
    setLoading(true);

    try {
      await client.users.loadProfile(userId, id);
    } finally {
      if (latestId.current === id) {
        setGuildId(id);
        setLoading(false);
      }
    }
  };

  return {
    guildId,
    selectedId,
    isLoading,
    select: (id: string | null) => void load(id),
    retry: () => void load(selectedId),
  };
};
