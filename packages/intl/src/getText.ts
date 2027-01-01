import type { IntlMessageGetter, TypedIntlMessageGetter } from '@discord/intl';
import { intl } from './intl';

/** A message without values. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- That's how the library says "no values".
export type PlainMessage = TypedIntlMessageGetter<{}>;

/** For tables of messages that take different values. */
export type AnyMessage = IntlMessageGetter;

/** A message, or text that isn't translated, like a plugin's. */
export type TextSource = string | PlainMessage;

export const getText = (source: TextSource) => (typeof source === 'string' ? source : intl.string(source));
