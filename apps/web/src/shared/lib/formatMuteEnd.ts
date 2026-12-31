import type { Mutable } from '@discord-react/core';

const formatter = new Intl.DateTimeFormat(undefined, {
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** Undefined when it's muted until it's turned back on. */
export const formatMuteEnd = (settings: Mutable | undefined) => {
  const end = settings?.mute_config?.end_time;

  return end ? `Muted until ${formatter.format(new Date(end))}` : undefined;
};
