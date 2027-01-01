import type { User } from '@discord/core';
import { useState } from 'react';
import { useProfileForm, type ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { useOwnedCollectibles, type OwnedCollectible } from './useOwnedCollectibles';

type PickedField = 'avatarDecoration' | 'nameplate' | 'effect' | 'frame';

interface PickerOptions {
  guildId: string | null;
  field: PickedField;

  /** One of `CollectibleType`. */
  type: number;
}

export interface Picker {
  /** With what's picked on it. */
  form: ProfileForm;

  items: OwnedCollectible[];
  isLoading: boolean;
  selectedId: string | null;
  select: (item: OwnedCollectible | null) => void;
  hasNitro: boolean;
  canApply: boolean;
  apply: () => void;
}

/** Something the user has to put on their profile. It's on there once they apply it, and kept once they save. */
export const usePicker = ({ guildId, field, type }: PickerOptions): Picker => {
  const form = useProfileForm(useCurrentUser() as User, guildId);
  const { items, isLoading } = useOwnedCollectibles(type);
  const hasNitro = useNitroFeature('profileCustomization');
  const pending = form.draft[field];
  const current = pending === undefined ? form.saved[field] : pending;
  const [selected, select] = useState<{ sku_id: string } | null>(current);
  const selectedId = selected?.sku_id ?? null;
  const isLocked = !hasNitro && items.some((item) => item.sku_id === selectedId && item.isNitro);
  const changes = { [field]: selected };

  return {
    form: { ...form, draft: { ...form.draft, ...changes } },
    items,
    isLoading,
    selectedId,
    select,
    hasNitro,
    canApply: selectedId !== (current?.sku_id ?? null) && !isLocked,
    apply: () => form.change(changes),
  };
};
