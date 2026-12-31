import { useState } from 'react';
import { Divider, RadioGroup, Stack, type ModalRenderProps, type RadioGroupOption } from 'discord-mana';
import { FormModal, UserError } from '@/features/modals';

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

const AUTO_ADD_OPTIONS: RadioGroupOption<FavoriteThreadSettings['autoAdd']>[] = [
  { name: 'To per-server category', desc: 'Each server gets a category with its name', value: 'per-guild' },
  { name: 'To their own category', desc: 'All go to Auto-Added Threads', value: 'own-category' },
  { name: 'Never', value: 'never' },
];

const REMOVE_OPTIONS = [
  { name: 'When archived', value: 0 },
  { name: 'When archived or after 7 days without activity', value: 7 },
  { name: 'When archived or after 14 days without activity', value: 14 },
  { name: 'Never', value: NEVER },
];

const REMOVE_FROM_OPTIONS: RadioGroupOption<FavoriteThreadSettings['removeFrom']>[] = [
  { name: 'Categories used for auto-add', value: 'auto-added' },
  { name: 'All favorited threads', value: 'all' },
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

  const save = async () => {
    try {
      await onSave(draft);
    } catch {
      throw new UserError('We couldn’t update your Favorites. Please try again.');
    }
  };

  return (
    <FormModal
      {...props}
      title="Thread Settings"
      submitText="Save"
      canSubmit={hasChanged(draft, settings)}
      onSubmit={save}
    >
      <Stack gap={16}>
        <RadioGroup
          label="Auto-add joined threads"
          options={AUTO_ADD_OPTIONS}
          value={draft.autoAdd}
          onChange={(autoAdd) => update({ autoAdd })}
        />

        <Divider />

        <RadioGroup
          label="Remove read threads"
          description="Threads with unread messages are never removed."
          options={REMOVE_OPTIONS}
          value={draft.removeAfterDays ?? NEVER}
          onChange={(days) => update({ removeAfterDays: days === NEVER ? null : days })}
        />

        <RadioGroup
          label="Remove from"
          options={REMOVE_FROM_OPTIONS}
          value={draft.removeFrom}
          onChange={(removeFrom) => update({ removeFrom })}
          disabled={draft.removeAfterDays === null}
        />
      </Stack>
    </FormModal>
  );
};
