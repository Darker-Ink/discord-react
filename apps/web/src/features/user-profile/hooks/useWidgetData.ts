import { findProfile, isApplicationWidget, isGamesWidget, readWidgets } from '@discord/core';
import type { ProfileWidgetDataProps } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** What the cards on someone's board show: games, and what they do in apps. It loads what's missing. */
export const useWidgetData = (userId: string): ProfileWidgetDataProps => {
  const isOwn = useCurrentUser()?.id === userId;
  const saved = useClientStore('profiles', (state) => findProfile(state, userId)?.widgets);
  const draft = useClientStore('profileWidgets', (state) => (isOwn ? state.draft : null));
  const widgets = useMemo(() => draft ?? readWidgets(saved), [draft, saved]);

  const gameIds = useMemo(
    () => widgets.filter(isGamesWidget).flatMap(({ data }) => data.games.map(({ game_id: id }) => id)),
    [widgets],
  );

  const applicationIds = useMemo(
    () => widgets.filter(isApplicationWidget).map(({ data }) => data.application_id),
    [widgets],
  );

  const games = useClientStore('games', (state) => gameIds.map((id) => state.games[id]));
  const configs = useClientStore('widgetConfigs', (state) => applicationIds.map((id) => state.configs[id]));
  const applications = useClientStore('widgetConfigs', (state) => applicationIds.map((id) => state.applications[id]));
  const identities = useClientStore('applicationIdentities', (state) => state.identities[userId]);
  const isOld = identities?.loadedAt === 0;

  useEffect(() => void client.profileWidgets.loadFor(userId, widgets), [userId, widgets, isOld]);

  return useMemo(() => {
    const isLoadingIdentities = !identities?.value && !identities?.error;

    return {
      // A game that's undefined in here is still loading.
      widgetGames: Object.fromEntries(gameIds.map((id, index) => [id, games[index]?.value])),

      widgetApplications: Object.fromEntries(
        applicationIds.map((id, index) => [
          id,
          {
            application: applications[index],
            config: configs[index]?.value?.[0] ?? null,

            identity: isLoadingIdentities
              ? undefined
              : (identities?.value?.find(({ application_id: applicationId }) => applicationId === id) ?? null),
          },
        ]),
      ),
    } as ProfileWidgetDataProps;
  }, [gameIds, games, applicationIds, applications, configs, identities]);
};
