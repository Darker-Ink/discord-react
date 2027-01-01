import { IntlManager, markdownFormatter, stringFormatter } from '@discord/intl';
import { reactFormatter } from './formatters';
import { DEFAULT_LOCALE, getDeviceLocale } from './locales';

/**
 * - `string`: text without values
 * - `formatToPlainString`: text with values, without markup
 * - `format`: for React, with bold text and links
 * - `data`: dates, numbers, plurals and lists
 */
export const intl = new IntlManager({
  initialLocale: getDeviceLocale(),
  defaultLocale: DEFAULT_LOCALE,
}).withFormatters({
  format: reactFormatter,
  formatToPlainString: stringFormatter,
  formatToMarkdownString: markdownFormatter,
});
