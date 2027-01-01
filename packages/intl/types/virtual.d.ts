declare module 'virtual:intl' {
  import type { LocaleImportMap } from '@discord/intl/dist/message-loader';

  type Messages = Awaited<ReturnType<LocaleImportMap[string]>>['default'];

  export const imports: LocaleImportMap;

  export const onUpdate: (listener: (locale: string, messages: Messages) => void) => void;
}
