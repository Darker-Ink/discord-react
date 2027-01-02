import type { Channel, Sticker } from '@discord/core';
import type { ChannelTextAreaHandle, ChannelTextAreaProps, ExpressionPickerHandle } from 'discord-mana';
import { useRef, type RefObject } from 'react';
import { useStore } from 'zustand';
import { attachSticker } from '@/features/composer/lib/composerStore';
import { pickerWidthStore, setPickerWidth } from '@/features/composer/lib/pickerWidth';
import { GifPicker } from '@/features/gifs';
import { StickerPicker } from '@/features/stickers';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';
import { useStickerPackOpener } from './useStickerPackOpener';

interface ExpressionPickersOptions {
  channel: Channel;
  editorRef: RefObject<ChannelTextAreaHandle | null>;

  /** Where the message's files and its sticker are kept. */
  listId: string;

  /** What's typed. */
  text: string;

  /** With text or files, a sticker goes into the message instead of being sent right away. */
  hasAttachments: boolean;

  /** Sends a GIF or a sticker on its own. */
  onSend: (message: { content: string; sticker?: Sticker }) => void;
}

type PickerProps = Pick<
  ChannelTextAreaProps,
  'pickerRef' | 'renderGifPicker' | 'renderStickerPicker' | 'pickerWidth' | 'onPickerWidthChange'
>;

/** The GIFs and stickers of a message input. Give it to a `ChannelTextArea`. */
export const useExpressionPickers = ({
  channel,
  editorRef,
  listId,
  text,
  hasAttachments,
  onSend,
}: ExpressionPickersOptions): PickerProps => {
  const pickerRef = useRef<ExpressionPickerHandle>(null);

  useShortcutTarget('toggleEmojis', () => pickerRef.current?.toggle('emoji'));
  useShortcutTarget('toggleGifs', () => pickerRef.current?.toggle('gif'));
  useShortcutTarget('toggleStickers', () => pickerRef.current?.toggle('sticker'));

  useStickerPackOpener(pickerRef, channel.id);

  return {
    pickerRef,
    pickerWidth: useStore(pickerWidthStore, (state) => state.width),
    onPickerWidthChange: setPickerWidth,

    renderGifPicker: ({ closePicker, width }) => (
      <GifPicker
        width={width}
        onSelect={({ url }, { shiftKey }) => {
          if (shiftKey) {
            const link = text === '' || text.endsWith(' ') ? url : ` ${url}`;

            editorRef.current?.insertText(link, link, true);
          } else {
            onSend({ content: url });
          }

          closePicker();
        }}
      />
    ),

    renderStickerPicker: ({ closePicker, width }) => (
      <StickerPicker
        channel={channel}
        width={width}
        onSelect={(sticker) => {
          if (text.trim() !== '' || hasAttachments) {
            attachSticker(listId, sticker);
          } else {
            onSend({ content: '', sticker });
          }

          closePicker();
        }}
        onClose={closePicker}
      />
    ),
  };
};
