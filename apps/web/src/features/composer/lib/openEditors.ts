import type { ChannelTextAreaHandle } from 'discord-mana';

/** The input of each channel that's on the screen. */
const editors = new Map<string, ChannelTextAreaHandle>();

/** Gives back what to call when the input is gone. */
export const registerEditor = (channelId: string, editor: ChannelTextAreaHandle) => {
  editors.set(channelId, editor);

  return () => {
    if (editors.get(channelId) === editor) {
      editors.delete(channelId);
    }
  };
};

export const focusEditor = (channelId: string) => editors.get(channelId)?.focus();

/** Between a channel and the thread next to it. */
export const focusOtherEditor = ({ ownerDocument }: Element, channelId: string) => {
  const ids = [...ownerDocument.querySelectorAll<HTMLElement>('[data-composer]')].map(
    ({ dataset }) => dataset.composer,
  );

  focusEditor(ids.find((id) => id !== channelId) ?? '');
};

export const canInsertInto = (channelId: string | null | undefined) => editors.has(channelId ?? '');

/** What's written there is gone. */
export const putCommandIntoEditor = (
  channelId: string,
  ...command: Parameters<ChannelTextAreaHandle['setCommand']>
) => {
  editors.get(channelId)?.setCommand(...command);
};

/** `rawText` is what's sent, like `<@id>` for a mention. */
export const insertIntoEditor = (channelId: string, text: string, rawText: string) => {
  const editor = editors.get(channelId);

  editor?.insertText(text, rawText, true);
  editor?.focus();
};
