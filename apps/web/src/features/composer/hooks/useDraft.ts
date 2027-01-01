import type { DraftKind } from '@discord-react/core';
import { useCallback } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** What's in an input of a channel. It survives switching channels and reloading. */
export const useDraft = (channelId: string, kind: DraftKind = 'message') => {
  const draft = useClientStore('drafts', ({ drafts }) => drafts[channelId]?.[kind]?.text ?? '');
  const onChange = useCallback((text: string) => client.drafts.save(channelId, text, kind), [channelId, kind]);

  return [draft, onChange] as const;
};
