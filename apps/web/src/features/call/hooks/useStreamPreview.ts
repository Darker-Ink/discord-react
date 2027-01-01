import { parseStreamKey } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The address of a picture of someone's screen that isn't watched. Null without one. */
export const useStreamPreview = (streamKey: string) => {
  const { url = null, expiresAt } = useClientStore('streamPreviews', ({ previews }) => ({
    url: previews[streamKey]?.url,
    expiresAt: previews[streamKey]?.expiresAt ?? 0,
  }));

  useEffect(() => {
    const load = () => void client.streams.loadPreview(parseStreamKey(streamKey));
    const timer = setTimeout(load, Math.max(0, expiresAt - Date.now()));

    return () => clearTimeout(timer);
  }, [streamKey, expiresAt]);

  return url;
};
