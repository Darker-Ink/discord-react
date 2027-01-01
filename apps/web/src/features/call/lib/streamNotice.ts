import type { StreamState } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** How Discord numbers what goes wrong with a stream. */
export const STREAM_ERROR = { failed: 2001, reconnecting: 2007 };

interface StreamNotice {
  title: string;
  description: string;
  errorCode?: string;
}

interface NoticeOptions {
  /** Of the one who shares. */
  name: string;

  isOwn: boolean;

  /** The user doesn't see their own screen right now, but the others do. */
  isOwnPaused: boolean;
}

/** What's over a stream that has no new pictures right now. */
export const getStreamNotice = (
  state: StreamState,
  { name, isOwn, isOwnPaused }: NoticeOptions,
): StreamNotice | null => {
  if (state === 'reconnecting') {
    return {
      title: intl.string(t.STREAM_RECONNECTING_ERROR),
      description: intl.string(t.STREAM_RECONNECTING_ERROR_SUBTEXT),
      errorCode: intl.formatToPlainString(t.AV_ERROR_CODE, { errorCode: STREAM_ERROR.reconnecting }),
    };
  }

  if (state === 'paused') {
    return {
      title: intl.string(t.STREAM_CAPTURE_PAUSED),

      description: isOwn
        ? intl.string(t.STREAM_CAPTURE_PAUSED_DETAILS)
        : intl.formatToPlainString(t.STREAM_CAPTURE_PAUSED_DETAILS_VIEWER, { username: name }),
    };
  }

  return isOwnPaused
    ? { title: intl.string(t.STREAM_PREVIEW_PAUSED), description: intl.string(t.STREAM_PREVIEW_PAUSED_SUBTEXT) }
    : null;
};
