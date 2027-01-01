import { type RecurrenceRule, getEventSchedule } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { GuildScheduledEventRecurrenceRuleFrequency as Frequency } from 'discord-api-types/v10';
import { saveFile } from '@/shared/lib/saveFile';
import type { EventDetails } from './types';

const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

const FREQUENCIES: Record<Frequency, string> = {
  [Frequency.Yearly]: 'YEARLY',
  [Frequency.Monthly]: 'MONTHLY',
  [Frequency.Weekly]: 'WEEKLY',
  [Frequency.Daily]: 'DAILY',
};

/** 20261231T180000Z */
const toCompactDate = (date: Date) => `${date.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`;

/** The rule in the format calendars use. */
const toRecurrenceText = (rule: RecurrenceRule) => {
  const weekdays = rule.by_weekday?.map((day) => WEEKDAYS[day]) ?? [];
  const nthWeekdays = rule.by_n_weekday?.map(({ n, day }) => `${n}${WEEKDAYS[day]}`) ?? [];
  const days = [...weekdays, ...nthWeekdays];

  return [
    `FREQ=${FREQUENCIES[rule.frequency]}`,
    `INTERVAL=${rule.interval}`,
    days.length > 0 && `BYDAY=${days.join(',')}`,
    rule.end && `UNTIL=${toCompactDate(new Date(rule.end))}`,
  ]
    .filter(Boolean)
    .join(';');
};

/** What a calendar needs to know about an event. */
const getCalendarEntry = ({ event, guild, channel }: EventDetails, occurrenceId: string | null) => {
  const { start, end } = getEventSchedule(event, occurrenceId);

  return {
    title: event.name,
    description: event.description ?? '',
    location: channel
      ? intl.formatToPlainString(t.CALENDAR_CHANNEL_LOCATION, { guildName: guild.name, channelName: channel.name })
      : (event.entity_metadata?.location ?? intl.string(t.NOTIFICATION_TITLE_DISCORD)),
    start,
    end: end ?? start,
    recurrence: event.recurrence_rule && toRecurrenceText(event.recurrence_rule),
  };
};

type CalendarEntry = ReturnType<typeof getCalendarEntry>;

const createUrl = (address: string, query: Record<string, string>) => `${address}?${new URLSearchParams(query)}`;

const createGoogleUrl = ({ title, description, location, start, end, recurrence }: CalendarEntry) =>
  createUrl('https://calendar.google.com/calendar/render', {
    action: 'TEMPLATE',
    text: title,
    details: description,
    location,
    dates: `${toCompactDate(start)}/${toCompactDate(end)}`,
    ...(recurrence && { recur: `RRULE:${recurrence}` }),
  });

const createYahooUrl = ({ title, description, location, start, end }: CalendarEntry) =>
  createUrl('https://calendar.yahoo.com/', {
    v: '60',
    title,
    desc: description,
    in_loc: location,
    st: toCompactDate(start),
    et: toCompactDate(end),
  });

const createOutlookUrl = ({ title, description, location, start, end }: CalendarEntry) =>
  createUrl('https://outlook.live.com/calendar/0/deeplink/compose', {
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    body: description,
    location,
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    allday: 'false',
  });

const escapeText = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

const createCalendarFile = (id: string, { title, description, location, start, end, recurrence }: CalendarEntry) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//discord-react//events//EN',
    'BEGIN:VEVENT',
    `UID:${id}@discord.com`,
    `DTSTAMP:${toCompactDate(new Date())}`,
    `DTSTART:${toCompactDate(start)}`,
    `DTEND:${toCompactDate(end)}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `LOCATION:${escapeText(location)}`,
    ...(recurrence ? [`RRULE:${recurrence}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

const CALENDAR_SITES = { google: createGoogleUrl, yahoo: createYahooUrl, outlook: createOutlookUrl };

export const openCalendarSite = (
  site: keyof typeof CALENDAR_SITES,
  details: EventDetails,
  occurrenceId: string | null,
) => {
  window.open(CALENDAR_SITES[site](getCalendarEntry(details, occurrenceId)), '_blank', 'noreferrer');
};

export const downloadCalendarFile = (details: EventDetails, occurrenceId: string | null) => {
  const text = createCalendarFile(details.event.id, getCalendarEntry(details, occurrenceId));

  saveFile(new Blob([text], { type: 'text/calendar' }), 'discord-event.ics');
};
