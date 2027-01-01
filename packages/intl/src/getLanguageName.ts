import { runtimeHashMessageKey } from '@discord/intl';
import { getText, type PlainMessage } from './getText';
import { t } from './messages';

/** The name of a language in the one that's shown. Its message has the code as its name, like `de`. */
export const getLanguageName = (code: string) => {
  const messages = t as unknown as Record<string, PlainMessage>;

  return getText(messages[runtimeHashMessageKey(code)]!);
};
