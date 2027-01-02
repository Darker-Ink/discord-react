import { runtimeHashMessageKey } from '@discord/intl';
import type { AnyMessage } from './getText';
import { t } from './messages';

/** A message by a name that's only known when the app runs, which the build couldn't shorten. */
export const getMessage = (name: string): AnyMessage | undefined => {
  return (t as unknown as Record<string, AnyMessage>)[runtimeHashMessageKey(name)];
};
