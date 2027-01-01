import { getErrorMessage } from '@discord/core';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { client } from '@/shared/lib/client';
import { useGuildTemplate } from './hooks/useGuildTemplate';
import { isNameLongEnough, templateDraft, toTemplateValues } from './lib/templateDraft';

/** Before there's a template, its name only waits for the button that makes it. */
const useHasChanges = () => {
  const template = useGuildTemplate(useOpenGuild().id);
  const saved = toTemplateValues(template);
  const { name, description } = templateDraft.useValues(saved);

  return template !== undefined && (name.trim() !== saved.name || description.trim() !== saved.description);
};

const Bar = () => {
  const { id } = useOpenGuild();
  const template = useGuildTemplate(id);
  const { isSaving, error } = templateDraft.useState();
  const values = templateDraft.useValues(toTemplateValues(template));

  const save = () => {
    if (template) {
      void templateDraft.save(() => client.guildTemplates.update(id, template.code, values));
    }
  };

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      isSaveDisabled={!isNameLongEnough(values.name)}
      errorMessage={getErrorMessage(error)}
      onSave={save}
      onReset={templateDraft.reset}
    />
  );
};

export const templateChanges = { useHasChanges, Bar };
