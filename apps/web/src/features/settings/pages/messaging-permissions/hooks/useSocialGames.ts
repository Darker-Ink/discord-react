import { ApplicationFlags } from '@discord/core';
import { useMemo } from 'react';
import { useAuthorizedApps } from '@/features/settings/lib/authorizedApps';

const SOCIAL_LAYER = ApplicationFlags.SocialLayer | ApplicationFlags.SocialLayerLimited;
const SOCIAL_SCOPES = ['sdk.social_layer', 'sdk.social_layer_presence'];

/** Games that the user connected, and that show their friends and messages. The newest come first. */
export const useSocialGames = () => {
  const { apps, isLoaded } = useAuthorizedApps();

  const games = useMemo(
    () =>
      apps
        .filter(({ application, scopes }) => {
          const isPartOfAnother = 'parent_id' in application && Boolean(application.parent_id);

          return (
            !isPartOfAnother &&
            (application.flags & SOCIAL_LAYER) !== 0 &&
            scopes.some((scope) => SOCIAL_SCOPES.includes(scope))
          );
        })
        .map(({ application }) => application)
        .sort((a, b) => Number(BigInt(b.id) - BigInt(a.id))),
    [apps],
  );

  return { games, isLoading: !isLoaded && apps.length === 0 };
};
