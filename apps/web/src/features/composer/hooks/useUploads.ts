import { useMemo } from 'react';
import { toShownUpload } from '@/features/composer/lib/uploads';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The files that go with the next message. */
export const useUploads = (channelId: string) => {
  const uploads = useClientStore('uploads', (state) => state.uploads[channelId]);

  return useMemo(() => uploads?.map(toShownUpload) ?? [], [uploads]);
};

export const useHasUploads = (channelId: string) => useClientStore('uploads', ({ uploads }) => channelId in uploads);
