import { useCallback } from 'react';
import { useStore } from 'zustand';
import { draftStore, setDraft } from '@/features/composer/lib/drafts';

/** What's in the input of a channel. It survives switching channels and reloading. */
export const useDraft = (channelId: string) => {
  const draft = useStore(draftStore, (drafts) => drafts[channelId] ?? '');
  const onChange = useCallback((text: string) => setDraft(channelId, text), [channelId]);

  return [draft, onChange] as const;
};
