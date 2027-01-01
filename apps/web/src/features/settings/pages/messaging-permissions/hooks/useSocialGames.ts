import { useMemo } from 'react';
import { useAuthorizations } from '@/features/settings/lib/authorizations';
import { usesSocialLayer } from '@/shared/lib/applications';

/** Games that the user connected, and that show their friends and messages. The newest come first. */
export const useSocialGames = () => {
  const { authorizations, isLoaded } = useAuthorizations();

  const games = useMemo(
    () =>
      authorizations
        .filter(({ application, scopes }) => usesSocialLayer(application, scopes))
        .map(({ application }) => application)
        .sort((a, b) => Number(BigInt(b.id) - BigInt(a.id))),
    [authorizations],
  );

  return { games, isLoading: !isLoaded && authorizations.length === 0 };
};
