import moment, { type Moment } from 'moment';

const FORMATS = [
  'h:mm:ssa',
  'h:mm:ss a',
  'H:mm:ss',
  'HH:mm:ss',
  'H.mm.ss',
  'HH.mm.ss',
  'h:mma',
  'h:mm a',
  'H:mm',
  'HH:mm',
  'H.mm',
  'HH.mm',
  'Hmm',
  'HHmm',
  'H:',
  'HH:',
  'H:m',
  'HH:m',
  'hmma',
  'ha',
  'h a',
  'H',
  'HH',
  'LT',
  'LTS',
];

/** Without "am" or "pm", these can mean two times. */
const HOUR_FORMATS = ['H', 'HH', 'Hmm', 'HHmm', 'H:', 'HH:', 'H:m', 'HH:m', 'H:mm', 'HH:mm'];

const DAY_FORMAT = 'YYYY-MM-DD';
const TIME_FORMAT = 'HH:mm:ss';

const has12HourClock = () => /a/i.test(moment.localeData().longDateFormat('LT'));

const isEndOfDay = (time: Moment) => time.parsingFlags().parsedDateParts[3] === 24;

/** Undefined when it isn't a time, or not one on that day because the clocks change. */
const parseSingle = (day: Moment, text: string, includeSeconds: boolean) => {
  const formats = FORMATS.map((format) => `${DAY_FORMAT} ${format}`);
  const time = moment.utc(`${day.format(DAY_FORMAT)} ${text.trim()}`, formats, true);

  if (!time.isValid() || isEndOfDay(time)) {
    return undefined;
  }

  if (!includeSeconds) {
    time.second(0);
  }

  const clock = time.format(TIME_FORMAT);
  const parsed = moment(`${day.format(DAY_FORMAT)} ${clock}`, `${DAY_FORMAT} ${TIME_FORMAT}`, true);

  return parsed.isValid() && parsed.format(TIME_FORMAT) === clock ? parsed : undefined;
};

/** Reads what someone typed ("3:30 pm", "15.30", "9"). `preferred` is the first one that isn't before `value`. */
export const parseTime = (value: Moment, text: string, includeSeconds = false) => {
  const plain = moment.utc(text.trim(), HOUR_FORMATS, true);
  const plainHour = plain.parsingFlags().parsedDateParts[3];
  const isAmbiguous = has12HourClock() && plain.isValid() && plainHour != null && plainHour <= 12;

  const texts = isAmbiguous
    ? [plain.hour() % 12, (plain.hour() % 12) + 12].map((hour) => plain.clone().hour(hour).format('HH:mm'))
    : [text];

  const times = texts.flatMap((candidate) => parseSingle(value, candidate, includeSeconds) ?? []);
  const preferred = times.find((time) => time.isSameOrAfter(value, includeSeconds ? 'second' : 'minute')) ?? times[0];

  return { times, preferred };
};
