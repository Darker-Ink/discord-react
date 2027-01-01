import { ServerHubWidgetType } from '@core/constants';
import { isEqual } from '@core/lib';
import { APIError } from '@core/rest';
import type { ServerHubContent, ServerHubDraft, ServerHubWidget, WidgetConfig } from '@core/types';
import { isNewHubWidget } from './widgets';

export const hasHubChanges = ({ initial, current }: ServerHubDraft) => !isEqual(initial, current);

const toConfigBody = (config: WidgetConfig) => {
  if (config.type !== ServerHubWidgetType.ImageText) {
    return config;
  }

  const { type, title, text, image } = config;

  return { type, title, text, image };
};

/** What Discord wants for saving a hub. What's undefined stays as it is. */
export const toHubBody = ({ banner, widgets }: ServerHubContent) => ({
  header: { custom_banner: banner },

  widgets: widgets.map((widget) => ({
    id: isNewHubWidget(widget) ? undefined : widget.id,
    type: widget.type,
    position: widget.position,
    config: toConfigBody(widget.config),
  })),
});

/** The widget that saving failed for, and what Discord says about it. */
export const getFailedWidget = ({
  error,
  current,
}: ServerHubDraft): { widget: ServerHubWidget; message: string } | null => {
  const fields = error instanceof APIError ? Object.entries(error.fields) : [];

  for (const [field, message] of fields) {
    const [name, index] = field.split('.');
    const widget = name === 'widgets' ? current.widgets[Number(index)] : undefined;

    if (widget) {
      return { widget, message };
    }
  }

  return null;
};
