import { useCallback } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The text of the post that the user is writing. */
export const usePostDraft = (forumId: string) => {
  const text = useClientStore('drafts', ({ drafts }) => drafts[forumId]?.thread?.text ?? '');
  const onChange = useCallback((value: string) => client.drafts.save(forumId, value, 'thread'), [forumId]);

  return [text, onChange] as const;
};
