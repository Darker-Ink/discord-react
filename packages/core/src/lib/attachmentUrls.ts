import { HOUR, SECOND } from '@core/constants';
import type { Message } from '@core/types';

/** Addresses are replaced this long before they stop working. */
const RENEW_BEFORE = HOUR;

const PATHS = ['/attachments/', '/ephemeral-attachments/'];

/** In milliseconds since 1970. Undefined when the address doesn't say it. */
const getEnd = ({ searchParams }: URL) => {
  const end = Number.parseInt(searchParams.get('ex') ?? '', 16);

  return Number.isNaN(end) ? undefined : end * SECOND;
};

const isEnding = (end: number) => end <= Date.now() + RENEW_BEFORE;

const isExpired = (url: string | null | undefined) => {
  const parsed = url ? URL.parse(url) : null;
  const end = parsed && getEnd(parsed);

  return end ? isEnding(end) : false;
};

/** Uploaded files only have an address for a day. Ones without the end in them, like in old messages, don't work. */
export const needsNewUrl = (url: string) => {
  const parsed = URL.parse(url);

  if (!parsed || !PATHS.some((path) => parsed.pathname.startsWith(path))) {
    return false;
  }

  const end = getEnd(parsed);

  return end === undefined || isEnding(end);
};

/** Whether pictures or files in a message don't work anymore, or soon won't. Then it has to be loaded again. */
export const hasExpiredMedia = ({ attachments, embeds }: Message) => {
  return (
    attachments.some(({ url }) => isExpired(url)) ||
    embeds.some(({ image, video }) => isExpired(image?.url) || isExpired(video?.url))
  );
};
