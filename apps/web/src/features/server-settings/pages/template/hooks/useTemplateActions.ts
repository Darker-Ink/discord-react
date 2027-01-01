import { useFormSubmit } from '@/features/modals';
import {
  EMPTY_TEMPLATE,
  templateDraft,
  type TemplateValues,
} from '@/features/server-settings/pages/template/lib/templateDraft';
import { client } from '@/shared/lib/client';

const FIELDS = ['name', 'description'];

/** Makes the template and keeps it up to date. An error about one of them is gone when the next one starts. */
export const useTemplateActions = (guildId: string) => {
  const create = useFormSubmit(
    (values: TemplateValues) => client.guildTemplates.create(guildId, values),
    templateDraft.reset,
    FIELDS,
  );

  const sync = useFormSubmit((code: string) => client.guildTemplates.sync(guildId, code), undefined, FIELDS);

  return {
    isCreating: create.isPending,
    isSyncing: sync.isPending,
    fieldErrors: { ...create.fieldErrors, ...sync.fieldErrors },
    error: create.error ?? sync.error,

    create: (values: TemplateValues) => {
      sync.clearErrors();
      void create.submit({ ...EMPTY_TEMPLATE, ...values });
    },

    sync: (code: string) => {
      create.clearErrors();
      void sync.submit(code);
    },
  };
};
