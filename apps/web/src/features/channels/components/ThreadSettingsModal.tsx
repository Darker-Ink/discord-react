import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Divider, Modal, RadioGroup, Stack, Text, type ModalRenderProps, type RadioGroupOption } from 'discord-mana';
import { useSubmit } from '@/features/modals';

export interface FavoriteThreadSettings {
  /** Where threads go when you join them. */
  autoAdd: 'per-guild' | 'own-category' | 'never';

  /** Days without activity before a thread is removed. 0 waits until it's archived, null never removes one. */
  removeAfterDays: number | null;

  removeFrom: 'auto-added' | 'all';
}

interface ThreadSettingsModalProps extends ModalRenderProps {
  settings: FavoriteThreadSettings;
  onSave: (settings: FavoriteThreadSettings) => unknown;
}

const NEVER = -1;

const getAutoAddOptions = (): RadioGroupOption<FavoriteThreadSettings['autoAdd']>[] => [
  {
    name: intl.string(t.FAVORITES_GUILD_AUTO_ADD_THREADS_PER_SERVER_CATEGORY),
    desc: intl.string(t.FAVORITES_GUILD_AUTO_ADD_THREADS_PER_SERVER_CATEGORY_DESCRIPTION),
    value: 'per-guild',
  },
  {
    name: intl.string(t.FAVORITES_GUILD_AUTO_ADD_THREADS_OWN_CATEGORY),
    desc: intl.string(t.FAVORITES_GUILD_AUTO_ADD_THREADS_OWN_CATEGORY_DESCRIPTION),
    value: 'own-category',
  },
  { name: intl.string(t.FAVORITES_GUILD_AUTO_ADD_THREADS_NEVER), value: 'never' },
];

const getRemoveOptions = () => [
  { name: intl.string(t.FAVORITES_GUILD_PRUNE_WHEN_ARCHIVED), value: 0 },

  ...[7, 14].map((days) => ({
    name: intl.formatToPlainString(t.FAVORITES_GUILD_PRUNE_ARCHIVED_OR_DAYS_OPTION, { days }),
    value: days,
  })),

  { name: intl.string(t.FAVORITES_GUILD_PRUNE_NEVER), value: NEVER },
];

const getRemoveFromOptions = (): RadioGroupOption<FavoriteThreadSettings['removeFrom']>[] => [
  { name: intl.string(t.FAVORITES_GUILD_CLEANUP_AUTO_ADDED), value: 'auto-added' },
  { name: intl.string(t.FAVORITES_GUILD_CLEANUP_ALL), value: 'all' },
];

const hasChanged = (current: FavoriteThreadSettings, saved: FavoriteThreadSettings) => {
  if (current.autoAdd !== saved.autoAdd || current.removeAfterDays !== saved.removeAfterDays) {
    return true;
  }

  return current.removeAfterDays !== null && current.removeFrom !== saved.removeFrom;
};

/** When threads are added to Favorites, and when they leave again. */
export const ThreadSettingsModal = ({ settings, onSave, ...props }: ThreadSettingsModalProps) => {
  const [draft, setDraft] = useState(settings);

  const update = (changes: Partial<FavoriteThreadSettings>) => setDraft((current) => ({ ...current, ...changes }));

  const { submit, isPending, error } = useSubmit(() => onSave(draft), props.onClose);

  return (
    <Modal
      {...props}
      title={intl.string(t.FAVORITES_GUILD_THREAD_SETTINGS)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', disabled: isPending, onClick: props.onClose },
        {
          text: intl.string(t.SAVE),
          variant: 'primary',
          disabled: isPending || !hasChanged(draft, settings),
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
    >
      <Stack gap={16}>
        <RadioGroup
          label={intl.string(t.FAVORITES_GUILD_AUTO_ADD_JOINED_THREADS)}
          options={getAutoAddOptions()}
          value={draft.autoAdd}
          onChange={(autoAdd) => update({ autoAdd })}
          disabled={isPending}
        />

        <Divider />

        <RadioGroup
          label={intl.string(t.FAVORITES_GUILD_PRUNE_TIMING)}
          description={intl.string(t.FAVORITES_GUILD_PRUNE_TIMING_DESCRIPTION)}
          options={getRemoveOptions()}
          value={draft.removeAfterDays ?? NEVER}
          onChange={(days) => update({ removeAfterDays: days === NEVER ? null : days })}
          disabled={isPending}
        />

        <RadioGroup
          label={intl.string(t.FAVORITES_GUILD_PRUNE_SCOPE)}
          options={getRemoveFromOptions()}
          value={draft.removeFrom}
          onChange={(removeFrom) => update({ removeFrom })}
          disabled={isPending || draft.removeAfterDays === null}
        />

        {error && (
          <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
            {intl.string(t.FAVORITES_GUILD_THREAD_SETTINGS_ERROR)}
          </Text>
        )}
      </Stack>
    </Modal>
  );
};
