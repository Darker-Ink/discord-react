import { ServerHubWidgetType } from '@core/constants';
import type { CatalogWidget, ServerHubWidget, WidgetConfig } from '@core/types';

/** Of widgets that aren't saved yet. Discord gives them a real id then. */
const NEW_WIDGET_PREFIX = 'draft:';

const COLUMNS = [0, 1];

/** What a new hub starts with, by column. Those that the catalog doesn't have are left out. */
const STARTER_WIDGETS: readonly ServerHubWidgetType[][] = [
  [ServerHubWidgetType.Leaderboard, ServerHubWidgetType.Whiteboard],
  [ServerHubWidgetType.PopularGames],
];

/** Where a widget goes. Without an index, to the end of the column. */
export interface WidgetTarget {
  column: number;
  index?: number;
}

const getColumn = (column: number) => (column === 1 ? 1 : 0);

/** The left and the right column, each from top to bottom. */
export const getHubColumns = (widgets: ServerHubWidget[]): ServerHubWidget[][] => {
  return COLUMNS.map((column) => {
    return widgets
      .filter(({ position }) => getColumn(position.column) === column)
      .sort((a, b) => a.position.order - b.position.order);
  });
};

const joinColumns = (columns: ServerHubWidget[][]) => {
  return columns.flatMap((widgets, column) => {
    return widgets.map((widget, order) => {
      const { position } = widget;

      return position.column === column && position.order === order
        ? widget
        : { ...widget, position: { column, order } };
    });
  });
};

/** Numbers them without gaps. */
export const arrangeWidgets = (widgets: ServerHubWidget[]) => joinColumns(getHubColumns(widgets));

export const insertWidget = (
  widgets: ServerHubWidget[],
  widget: ServerHubWidget,
  { column, index = Infinity }: WidgetTarget = { column: 0 },
) => {
  const columns = getHubColumns(widgets);

  columns[getColumn(column)].splice(Math.max(index, 0), 0, widget);

  return joinColumns(columns);
};

/** `index` counts without the widget itself. */
export const moveWidget = (widgets: ServerHubWidget[], widgetId: string, target: WidgetTarget) => {
  const widget = widgets.find(({ id }) => id === widgetId);

  return widget ? insertWidget(removeWidget(widgets, widgetId), widget, target) : widgets;
};

export const removeWidget = (widgets: ServerHubWidget[], widgetId: string) => {
  return arrangeWidgets(widgets.filter(({ id }) => id !== widgetId));
};

export const isNewWidget = ({ id }: Pick<ServerHubWidget, 'id'>) => id.startsWith(NEW_WIDGET_PREFIX);

const createConfig = (type: ServerHubWidgetType): WidgetConfig => {
  return type === ServerHubWidgetType.ImageText ? { type, title: null, text: null, image_hash: null } : { type };
};

export const createWidget = ({ type, name, locked }: CatalogWidget): ServerHubWidget => ({
  id: `${NEW_WIDGET_PREFIX}${crypto.randomUUID()}`,
  type,
  position: { column: 0, order: 0 },
  config: createConfig(type),
  default_title: name,
  requires_hydration: false,
  locked,
});

export const createStarterWidgets = (catalog: CatalogWidget[]) => {
  return STARTER_WIDGETS.flatMap((types, column) => {
    return types
      .flatMap((type) => catalog.find((widget) => widget.type === type) ?? [])
      .map((widget, order) => ({ ...createWidget(widget), position: { column, order } }));
  });
};

/** The ones that the hub doesn't have too many of yet. */
export const getAvailableWidgets = (catalog: CatalogWidget[], widgets: ServerHubWidget[]) => {
  return catalog.filter(({ type, max_instances: limit }) => {
    return widgets.filter((widget) => widget.type === type).length < limit;
  });
};
