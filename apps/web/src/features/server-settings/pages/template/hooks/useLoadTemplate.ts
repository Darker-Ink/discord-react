import { useEffect, useState } from 'react';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** Asks for the template of a server, each time the page opens. */
export const useLoadTemplate = (guildId: string) => {
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    client.guildTemplates
      .loadForGuild(guildId)
      .catch((caught: unknown) => setError(errorMessage(caught)))
      .finally(() => setLoading(false));
  }, [guildId]);

  return { isLoading, error };
};
