import { MAX_WIDGET_GAMES, ProfileWidgetType, type GameWidgetType } from '@core/constants';
import type { WidgetConfigsState } from '@core/stores';
import type { ApplicationWidgetConfig, ProfileWidget } from '@core/types';
import { getProfileWidgetKey } from './readWidgets';

const GAME_WIDGETS = Object.keys(MAX_WIDGET_GAMES) as GameWidgetType[];

/** Whether an app's widget can be shown. Apps can have one that isn't finished. */
const isComplete = ({ surfaces }: ApplicationWidgetConfig) => {
  return Boolean(surfaces?.widget_top && surfaces.widget_bottom && surfaces.add_widget_preview);
};

/** What the user can still add to their profile: the widgets of apps, then the ones with games they pick. */
export const getAddableWidgets = (
  widgets: ProfileWidget[],
  { configs, featured }: WidgetConfigsState,
): ProfileWidget[] => {
  const added = new Set(widgets.map(getProfileWidgetKey));

  const ofApplications = (featured.value ?? []).flatMap((id): ProfileWidget[] => {
    const config = configs[id]?.value?.[0];

    return config && isComplete(config) ? [{ data: { type: ProfileWidgetType.Application, application_id: id } }] : [];
  });

  const ofGames = GAME_WIDGETS.map((type): ProfileWidget => ({ data: { type, games: [] } }));

  return [...ofApplications, ...ofGames].filter((widget) => !added.has(getProfileWidgetKey(widget)));
};
