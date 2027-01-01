import moment, { type Moment } from 'moment';

export type HourCycle = 'h12' | 'h23';

type DateInput = Date | Moment;
type Style = Intl.DateTimeFormatOptions;

const LONG_FORMATS: Record<string, Style> = {
  LLLL: { dateStyle: 'full', timeStyle: 'short' },
  LLL: { dateStyle: 'long', timeStyle: 'short' },
  LL: { dateStyle: 'long' },
  L: { dateStyle: 'short' },
  LT: { timeStyle: 'short' },
  LTS: { timeStyle: 'medium' },
  'L LT': { dateStyle: 'short', timeStyle: 'short' },
  'L LTS': { dateStyle: 'short', timeStyle: 'medium' },
};

// Text in brackets stays as it is, so a letter of it isn't read as a format.
const LONG_FORMAT_RE = /(\[[^\]]*\])|L LTS?|LTS?|L{1,4}/g;

let locale = 'en-US';
let hourCycle: HourCycle | undefined;

const formatters = new Map<string, Intl.DateTimeFormat>();

const createFormatter = (style: Style) => {
  try {
    return new Intl.DateTimeFormat(locale, { ...style, hourCycle });
  } catch {
    return new Intl.DateTimeFormat(undefined, { ...style, hourCycle });
  }
};

const formatLong = (date: DateInput, format: string) => {
  let formatter = formatters.get(format);

  if (!formatter) {
    formatter = createFormatter(LONG_FORMATS[format]);
    formatters.set(format, formatter);
  }

  return formatter.format(date.valueOf());
};

/** Without an hour cycle, it's the one usual in the language. */
export const configureDates = (options: { locale?: string; hourCycle?: HourCycle }) => {
  locale = options.locale ?? locale;

  if ('hourCycle' in options) {
    hourCycle = options.hourCycle;
  }

  formatters.clear();
};

/**
 * Formats a date in the language of the app. The long formats are the browser's (`LT` is "4:20 PM", `LL` is
 * "November 26, 2026"), the rest is moment's (`dddd` is "Tuesday").
 */
export const formatDate = (date: DateInput, format: string) => {
  if (format in LONG_FORMATS) {
    return formatLong(date, format);
  }

  return moment(date).format(
    format.replace(LONG_FORMAT_RE, (match, text?: string) => text ?? `[${formatLong(date, match)}]`),
  );
};
