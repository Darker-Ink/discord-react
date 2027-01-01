import type { Message } from '@discord-react/core';
import { toPlainText } from '@/shared/lib/toPlainText';
import { toNameLine } from './toNameLine';

const MAX_LENGTH = 40;
const MAX_QUESTION_LENGTH = 80;

/** Markdown for titles and lists. */
const LEADING_MARKS = /^[ #-]+/;

/** Keeps what's between the words. */
const WORDS = /((?:\s|[!@#$%^&*()_\-+={}[\]:";'<>?,./])+)/;

const shorten = (text: string, length: number) => (text.length > length ? `${text.slice(0, length)}...` : text);

/** As many whole words as fit. */
const cutAfterWord = (text: string) => {
  const [first = '', ...parts] = text.split(WORDS);
  let name = first;

  for (const part of parts) {
    if (name.length + part.length > MAX_LENGTH) {
      break;
    }

    name += part;
  }

  return shorten(name, MAX_LENGTH);
};

/** What a thread is called when it's made from this message and the user doesn't name it. It can be nothing. */
export const suggestName = (message: Message, guildId: string | null) => {
  const title = message.embeds[0]?.title;
  const question = message.poll?.question.text;

  if (title) {
    return shorten(title, MAX_LENGTH);
  }

  if (question) {
    return shorten(question, MAX_QUESTION_LENGTH);
  }

  const [firstLine = ''] = toPlainText(message.content, { guildId }).split('\n');

  return cutAfterWord(toNameLine(firstLine, true).replace(LEADING_MARKS, ''));
};
