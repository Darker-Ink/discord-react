import type { VerificationForm } from '@discord/core';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { accessDraft, toAccessValues } from '@/features/server-settings/pages/access/lib/accessValues';
import { discoveryStore } from '@/features/server-settings/pages/access/lib/discovery';
import { useClientStore } from '@/shared/hooks/useClientStore';

const EMPTY_FORM: VerificationForm = { version: null, description: null, form_fields: [] };

/** How people join the open server: what's saved of that, and with the changes. */
export const useAccess = () => {
  const guild = useOpenGuild();
  const loadable = useClientStore('memberVerification', ({ forms }) => forms[guild.id]);
  const profile = useClientStore('guildProfiles', ({ profiles }) => profiles[guild.id]?.value);

  // When it can't be loaded, it shows like one that's empty.
  const form = loadable?.value ?? (loadable?.error ? EMPTY_FORM : undefined);

  const metadata = useStore(discoveryStore, (state) => state.metadata[guild.id]);
  const saved = useMemo(() => ({ guild, form, profile, metadata }), [guild, form, profile, metadata]);
  const savedValues = useMemo(() => toAccessValues(saved), [saved]);

  return { saved, guild, form, values: accessDraft.useValues(savedValues) };
};
