import { intl } from '@discord-react/intl';

/**
 * Text for a count that can be capped, like "50+" or "100k+". A message needs a number to pick the plural, so the cap
 * goes in afterwards.
 */
export const formatCappedCount = (label: number | string, format: (count: number) => string) => {
  const count = parseInt(String(label).replace('k', '000'), 10);
  const text = format(count);

  return typeof label === 'string' && label.endsWith('+') ? text.replace(intl.data.formatNumber(count), label) : text;
};
