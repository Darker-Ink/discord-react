import { getMessage } from './getMessage';
import { getText, type PlainMessage } from './getText';

/** The name of a language in the one that's shown. Its message has the code as its name, like `de`. */
export const getLanguageName = (code: string) => getText(getMessage(code) as PlainMessage);
