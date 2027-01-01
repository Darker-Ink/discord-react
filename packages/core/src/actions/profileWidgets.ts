import type { APIApplication } from 'discord-api-types/v10';
import { HOUR, Routes } from '@core/constants';
import { findProfile } from '@core/profiles';
import {
  getSaveableWidgets,
  isApplicationWidget,
  isGamesWidget,
  readWidgets,
  toWidgetBody,
} from '@core/profileWidgets';
import type { ApplicationIdentity, ApplicationWidgetConfig, ProfileWidget } from '@core/types';
import type { SuggestedGames } from '@core/stores';
import type { createApplicationActions } from './applications';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';
import type { createGameActions } from './games';

interface UsedActions {
  applications: ReturnType<typeof createApplicationActions>;
  games: ReturnType<typeof createGameActions>;
}

interface FeaturedAnswer {
  applications?: APIApplication[];
  configs: Record<string, ApplicationWidgetConfig[]>;
}

/** These exist once per user, so the loader's key doesn't matter. */
const ONLY_KEY = '';

/** The board on profiles: cards with games, or with what someone does in an app. */
export const createProfileWidgetActions = (context: ActionContext, { applications, games }: UsedActions) => {
  const { rest, dispatcher, stores } = context;

  const getOwnId = () => stores.currentUser.getState().user?.id ?? '';
  const getSaved = (userId: string) => readWidgets(findProfile(stores.profiles.getState(), userId)?.widgets);
  const setSaving = (isSaving: boolean) => dispatcher.dispatch('WIDGET_SAVING_CHANGE', { isSaving });
  const discard = () => dispatcher.dispatch('WIDGET_DRAFT_CHANGE', { draft: null });

  const addApplications = (added: (APIApplication | undefined)[]) => {
    dispatcher.dispatch('WIDGET_APPLICATIONS_LOADED', { applications: added.filter((app) => app !== undefined) });
  };

  const loadSuggestions = createLoader<SuggestedGames>(context, {
    get: () => stores.profileWidgets.getState().suggestions,
    set: (_key, suggestions) => dispatcher.dispatch('SUGGESTED_GAMES_CHANGE', { suggestions }),

    request: async () => {
      const answer = await rest.get<{ suggested_games?: string[]; suggested_wishlist_games?: string[] }>(
        Routes.me.suggestedGames,
      );

      return { played: answer.suggested_games ?? [], wantToPlay: answer.suggested_wishlist_games ?? [] };
    },
  });

  const loadFeatured = createLoader<string[]>(context, {
    get: () => stores.widgetConfigs.getState().featured,
    set: (_key, featured) => dispatcher.dispatch('FEATURED_WIDGETS_CHANGE', { featured }),

    request: async () => {
      const { configs, applications: added = [] } = await rest.get<FeaturedAnswer>(
        Routes.applications.featuredWidgetConfigs,
      );

      addApplications(added);
      dispatcher.dispatch('FEATURED_WIDGETS_CHANGE', { featured: { isLoading: true }, configs });

      return Object.keys(configs);
    },
  });

  const loadConfigs = createLoader<ApplicationWidgetConfig[]>(context, {
    get: (applicationId) => stores.widgetConfigs.getState().configs[applicationId],
    set: (applicationId, configs) => dispatcher.dispatch('WIDGET_CONFIGS_CHANGE', { applicationId, configs }),

    request: async (applicationId) => {
      const configs = await rest.get<ApplicationWidgetConfig[]>(Routes.applications.widgetConfigs(applicationId));

      addApplications(configs.map(({ application }) => application));

      return configs;
    },
  });

  const loadIdentities = createLoader<ApplicationIdentity[]>(context, {
    maxAge: HOUR,
    get: (userId) => stores.applicationIdentities.getState().identities[userId],
    set: (userId, identities) => dispatcher.dispatch('APPLICATION_IDENTITIES_CHANGE', { userId, identities }),

    request: async (userId) => {
      const { identities } = await rest.get<{ identities: ApplicationIdentity[] }>(
        Routes.users.applicationIdentities(userId),
        { query: { with_profiles: true } },
      );

      return identities;
    },
  });

  const loadApplicationWidgets = async (applicationIds: string[]) => {
    await loadFeatured(ONLY_KEY);

    // One that failed before isn't asked for again each time that someone opens a profile.
    const { configs } = stores.widgetConfigs.getState();

    await Promise.all(applicationIds.filter((id) => !configs[id]).map((id) => loadConfigs(id)));

    const known = stores.widgetConfigs.getState().applications;
    const unknown = applicationIds.filter((id) => !known[id]);

    if (unknown.length > 0) {
      // Without this only the name and the icon are missing.
      addApplications(await applications.getMany(unknown).catch(() => []));
    }
  };

  return {
    /**
     * Gets what the widgets of someone show: their games, and the looks and the user's data of apps. Call it once the
     * profile is there. It never rejects.
     */
    loadFor: async (userId: string, widgets: ProfileWidget[] = getSaved(userId)) => {
      const gameIds = widgets.filter(isGamesWidget).flatMap(({ data }) => data.games.map(({ game_id: id }) => id));
      const applicationIds = widgets.filter(isApplicationWidget).map(({ data }) => data.application_id);

      await Promise.all([
        games.load(gameIds),
        ...(applicationIds.length > 0 ? [loadIdentities(userId), loadApplicationWidgets(applicationIds)] : []),
      ]);
    },

    /** Someone's accounts in apps and games. It never rejects. */
    loadIdentities,

    setIdentityVisible: (applicationId: string, identityId: string, isVisible: boolean) => {
      return rest.patch(Routes.me.applicationIdentity(applicationId, identityId), {
        body: { connection_visible: isVisible },
      });
    },

    /** The apps whose widgets can be added, for `getAddableWidgets`. */
    loadFeatured: () => loadFeatured(ONLY_KEY),

    /** For `getSuggestedGameIds`. */
    loadSuggestedGames: () => loadSuggestions(ONLY_KEY),

    /**
     * Changes the draft of the user's own widgets, and starts one when there's none. Their profile has to be loaded
     * before. Gives false when `change` leaves the list as it is, like for a game that's already there.
     */
    edit: (change: (widgets: ProfileWidget[]) => ProfileWidget[]) => {
      const profile = findProfile(stores.profiles.getState(), getOwnId());

      // Saving would remove the widgets that aren't known yet.
      if (!profile) {
        return false;
      }

      const saved = readWidgets(profile.widgets);
      const current = stores.profileWidgets.getState().draft ?? saved;
      const draft = change(current);

      if (draft === current) {
        return false;
      }

      dispatcher.dispatch('WIDGET_DRAFT_CHANGE', { draft, saved });

      return true;
    },

    /** Goes back to what's saved. */
    discard,

    /** Saves the draft, or these widgets. Empty ones are left out. */
    save: async (widgets: ProfileWidget[] | null = stores.profileWidgets.getState().draft) => {
      if (!widgets) {
        return;
      }

      setSaving(true);

      try {
        const userId = getOwnId();

        const answer = await rest.put<{ widgets: ProfileWidget[] }>(Routes.me.widgets, {
          body: { widgets: getSaveableWidgets(widgets).map(toWidgetBody) },
        });

        dispatcher.dispatch('PROFILE_FIELDS_CHANGE', { userId, fields: { widgets: answer.widgets } });
        discard();
      } finally {
        setSaving(false);
      }
    },
  };
};
