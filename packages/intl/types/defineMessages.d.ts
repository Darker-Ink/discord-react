import '@discord/intl';

interface MessageWithMeta {
  message: string;
  description?: string;
}

declare module '@discord/intl' {
  /** The library only has it as a type, because the message files are never run. */
  export const defineMessages: (messages: Record<string, string | MessageWithMeta>) => unknown;
}
