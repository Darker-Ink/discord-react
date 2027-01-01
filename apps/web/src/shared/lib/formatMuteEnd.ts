import type { Mutable } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';

/** Undefined when it's muted until it's turned back on. */
export const formatMuteEnd = (settings: Mutable | undefined) => {
  const end = settings?.mute_config?.end_time;

  if (!end) {
    return undefined;
  }

  const endTime = intl.data.formatDate(new Date(end), {
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return intl.formatToPlainString(t.MUTED_UNTIL_TIME, { endTime });
};
