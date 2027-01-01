import type { Channel, Sticker } from '@discord/core';
import type { ChannelTextAreaHandle, ChannelTextAreaProps } from 'discord-mana';
import type { RefObject } from 'react';
import { useStore } from 'zustand';
import { attachSticker } from '@/features/composer/lib/composerStore';
import { pickerWidthStore, setPickerWidth } from '@/features/composer/lib/pickerWidth';
import { GifPicker } from '@/features/gifs';
import { StickerPicker } from '@/features/stickers';

interface ExpressionPickersOptions {
  channel: Channel;
  editorRef: RefObject<ChannelTextAreaHandle | null>;

  /** Where the message's files and its sticker are kept. */
  listId: string;

  /** Something else is in the message already, so a sticker goes with it. */
  hasContent: boolean;

  /** Sends a GIF or a sticker on its own. */
  onSend: (message: { content: string; sticker?: Sticker }) => void;
}

type PickerProps = Pick<
  ChannelTextAreaProps,
  'renderGifPicker' | 'renderStickerPicker' | 'pickerWidth' | 'onPickerWidthChange'
>;

/** The GIFs and stickers of a message input. Give it to a `ChannelTextArea`. */
export const useExpressionPickers = ({
  channel,
  editorRef,
  listId,
  hasContent,
  onSend,
}: ExpressionPickersOptions): PickerProps => ({
  pickerWidth: useStore(pickerWidthStore, (state) => state.width),
  onPickerWidthChange: setPickerWidth,

  renderGifPicker: ({ closePicker, width }) => (
    <GifPicker
      width={width}
      onSelect={({ url }, { shiftKey }) => {
        if (shiftKey) {
          editorRef.current?.insertText(url, url, true);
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
        if (hasContent) {
          attachSticker(listId, sticker);
        } else {
          onSend({ content: '', sticker });
        }

        closePicker();
      }}
      onClose={closePicker}
    />
  ),
});
