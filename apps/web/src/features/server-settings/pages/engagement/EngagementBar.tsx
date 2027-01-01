import { getErrorMessage } from '@discord/core';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { saveGuild } from '@/features/server-settings/lib/saveGuild';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { engagementDraft, toEngagementChanges, widgetDraft } from './lib/engagementValues';
import { saveWidget, useWidget } from './lib/widgetStore';

const useHasChanges = () => {
  const guild = useOpenGuild();
  const hasGuildChanges = engagementDraft.useHasChanges(guild);
  const hasWidgetChanges = widgetDraft.useHasChanges(useWidget(guild.id));

  return hasGuildChanges || hasWidgetChanges;
};

const Bar = () => {
  const guild = useOpenGuild();
  const widget = useWidget(guild.id);
  const settings = engagementDraft.useState();
  const widgetSettings = widgetDraft.useState();
  const hasWidgetChanges = widgetDraft.useHasChanges(widget);

  const save = async () => {
    const changes = toEngagementChanges({ ...guild, ...settings.changes }, guild);

    await engagementDraft.save(() => saveGuild(guild.id, changes));

    if (widget && hasWidgetChanges) {
      await widgetDraft.save(() => saveWidget(guild.id, { ...widget, ...widgetSettings.changes }));
    }
  };

  const reset = () => {
    engagementDraft.reset();
    widgetDraft.reset();
  };

  return (
    <UnsavedChangesBar
      isSaving={settings.isSaving}
      errorMessage={getErrorMessage(settings.error)}
      onSave={() => void save()}
      onReset={reset}
    />
  );
};

export const engagementChanges = { useHasChanges, Bar };
