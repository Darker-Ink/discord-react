import type { CallStream } from '@discord/core';
import { parseStreamKey } from '@discord/core';
import clsx from 'clsx';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getArtworkURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import styles from './StreamPreview.module.css';

const FALLBACK_ARTWORK = '7f91e02f291cb7fc2672f07bee633c6d72c06a898cd751e57448b3609e91fa8c';

interface StreamPreviewProps {
  stream: CallStream;

  /** In the background, so that something on it can be read. */
  isFaint?: boolean;

  /** Shows nothing until there's a picture. */
  hasFallback?: boolean;
}

/** A picture of someone's screen that isn't watched. */
export const StreamPreview = ({ stream: { id }, isFaint = false, hasFallback = true }: StreamPreviewProps) => {
  const { url = null, expiresAt } = useClientStore('streamPreviews', ({ previews }) => ({
    url: previews[id]?.url,
    expiresAt: previews[id]?.expiresAt ?? 0,
  }));

  useEffect(() => {
    const load = () => void client.streams.loadPreview(parseStreamKey(id));
    const timer = setTimeout(load, Math.max(0, expiresAt - Date.now()));

    return () => clearTimeout(timer);
  }, [id, expiresAt]);

  if (!url && !hasFallback) {
    return null;
  }

  return (
    <img
      className={clsx(styles.preview, !url && styles.fallback, url && isFaint && styles.faint)}
      src={url ?? getArtworkURL(FALLBACK_ARTWORK)}
      alt=""
      draggable={false}
    />
  );
};
