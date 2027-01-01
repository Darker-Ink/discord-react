import { intl, t } from '@discord-react/intl';
import { showToast } from 'discord-mana';
import type { ScheduledEvent } from './types';

/** With an occurrence the link opens that event of the series. */
export const getEventUrl = ({ guild_id, id }: ScheduledEvent, occurrenceId: string | null = null) => {
  return ['https://discord.com/events', guild_id, id, occurrenceId].filter(Boolean).join('/');
};

/** An invite to the server that shows the event. */
export const getEventInviteUrl = (code: string, eventId: string) => `https://discord.gg/${code}?event=${eventId}`;

export const copyEventUrl = async (event: ScheduledEvent, occurrenceId: string | null) => {
  await navigator.clipboard.writeText(getEventUrl(event, occurrenceId));
  showToast({ text: intl.string(t.COPIED_LINK), variant: 'success' });
};
