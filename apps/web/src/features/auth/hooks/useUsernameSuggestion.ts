import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** A free username that looks like the display name. Null without one. */
export const useUsernameSuggestion = (displayName: string, isWanted: boolean) => {
  const [suggestion, setSuggestion] = useState<{ displayName: string; username: string } | null>(null);
  const isLoaded = suggestion?.displayName === displayName;

  useEffect(() => {
    if (!isWanted || isLoaded || displayName === '') {
      return;
    }

    let isOutdated = false;

    client.auth
      .suggestUsername(displayName)
      .then((username) => {
        if (!isOutdated) {
          setSuggestion({ displayName, username });
        }
      })
      .catch(() => undefined);

    return () => {
      isOutdated = true;
    };
  }, [displayName, isWanted, isLoaded]);

  return isLoaded ? suggestion.username : null;
};
