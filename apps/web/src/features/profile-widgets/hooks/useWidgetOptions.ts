import {
  getAddableWidgets,
  hasOfficialGame,
  isApplicationWidget,
  isGamesWidget,
  MAX_PROFILE_WIDGETS,
  type ApplicationWidget,
} from '@discord/core';
import { useEffect, useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { useOwnWidgets } from './useOwnWidgets';

/** What the user can still add to their profile. */
export const useWidgetOptions = () => {
  const userId = useCurrentUser()?.id ?? '';
  const { widgets } = useOwnWidgets();
  const configs = useClientStore('widgetConfigs', (state) => state);
  const options = useMemo(() => getAddableWidgets(widgets, configs), [widgets, configs]);

  const isOfGame = ({ data }: ApplicationWidget) => {
    const application = configs.applications[data.application_id];

    return !application || hasOfficialGame(application);
  };

  const ofApplications = options.filter(isApplicationWidget);

  const hasApplications = ofApplications.length > 0;

  useEffect(() => void client.profileWidgets.loadFeatured(), []);

  // That also says in which apps the user has an account.
  useEffect(() => {
    if (hasApplications) {
      void client.profileWidgets.loadFor(userId, options);
    }
  }, [userId, hasApplications, options]);

  return {
    isFull: widgets.length >= MAX_PROFILE_WIDGETS,
    interests: options.filter(isGamesWidget),
    gameStats: ofApplications.filter(isOfGame),
    apps: ofApplications.filter((widget) => !isOfGame(widget)),
  };
};
