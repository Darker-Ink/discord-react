import moment, { type Moment } from 'moment';
import { formatDate } from '@discord-mana/components';

// `<t:unix:format>` timestamps, formatted like the client: dates in its long formats, and relative times from moment,
// counting seconds up to a minute and minutes up to an hour.

const relative = (date: Moment) => {
  const seconds = moment.relativeTimeThreshold('s') as number;
  moment.relativeTimeThreshold('s', 60);
  const secondsWithNumber = moment.relativeTimeThreshold('ss') as number;
  moment.relativeTimeThreshold('ss', -1);
  const minutes = moment.relativeTimeThreshold('m') as number;
  moment.relativeTimeThreshold('m', 60);
  let result: string | null = null;
  try {
    result = moment(date.toDate()).fromNow();
  } catch {
    // Falls back to the default thresholds below.
  }
  moment.relativeTimeThreshold('s', seconds);
  moment.relativeTimeThreshold('ss', secondsWithNumber);
  moment.relativeTimeThreshold('m', minutes);
  return result ?? moment(date.toDate()).fromNow();
};

type Formatter = (date: Moment) => string;

export const TIMESTAMP_FORMATS: Record<string, Formatter> = Object.assign(Object.create(null), {
  t: (date: Moment) => formatDate(date, 'LT'),
  T: (date: Moment) => formatDate(date, 'LTS'),
  d: (date: Moment) => formatDate(date, 'L'),
  D: (date: Moment) => formatDate(date, 'LL'),
  f: (date: Moment) => formatDate(date, 'LLL'),
  F: (date: Moment) => formatDate(date, 'LLLL'),
  s: (date: Moment) => formatDate(date, 'L LT'),
  S: (date: Moment) => formatDate(date, 'L LTS'),
  R: (date: Moment) => relative(date),
});

export type TimestampFormat = 't' | 'T' | 'd' | 'D' | 'f' | 'F' | 's' | 'S' | 'R';

export const TIMESTAMP_RE = new RegExp(`^<t:(-?\\d{1,17})(?::(${Object.keys(TIMESTAMP_FORMATS).join('|')}))?>`);

export interface ParsedTimestamp {
  timestamp: string;
  format: string | undefined;
  parsed: Moment;
  /** The full date for the tooltip (`F`). */
  full: string;
  formatted: string;
}

export const parseTimestamp = (timestamp: string, format: string | undefined): ParsedTimestamp | null => {
  const parsed = moment(Number(timestamp) * 1000);
  if (!parsed.isValid()) return null;
  let formatter = format != null ? TIMESTAMP_FORMATS[format] : undefined;
  if (formatter == null) formatter = TIMESTAMP_FORMATS.f;
  return { timestamp, format, parsed, full: TIMESTAMP_FORMATS.F(parsed), formatted: formatter(parsed) };
};

export const timestampMarkdown = (timestamp: string, format?: TimestampFormat) =>
  format != null ? `<t:${timestamp}:${format}>` : `<t:${timestamp}>`;
