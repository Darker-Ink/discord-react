import type { CallStream } from '@discord/core';
import clsx from 'clsx';
import previewLoading from '@/features/call/assets/stream-preview-loading.svg';
import { useStreamPreview } from '@/features/call/hooks/useStreamPreview';
import styles from './StreamPreview.module.css';

interface StreamPreviewProps {
  stream: CallStream;

  /** In the background, so that something on it can be read. */
  isFaint?: boolean;

  /** Shows nothing until there's a picture. */
  hasFallback?: boolean;
}

/** A picture of someone's screen that isn't watched. */
export const StreamPreview = ({ stream: { id }, isFaint = false, hasFallback = true }: StreamPreviewProps) => {
  const url = useStreamPreview(id);

  if (!url && !hasFallback) {
    return null;
  }

  return (
    <img
      className={clsx(styles.preview, !url && styles.fallback, url && isFaint && styles.faint)}
      src={url ?? previewLoading}
      alt=""
      draggable={false}
    />
  );
};
