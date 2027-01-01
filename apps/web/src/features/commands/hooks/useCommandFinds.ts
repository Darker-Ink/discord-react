import type { Channel } from '@discord/core';
import type { ApplicationCommand, EditorResolvers } from 'discord-mana';
import { useCallback, useEffect, useRef } from 'react';
import type { PickedFind } from '@/features/commands/lib/types';
import { client } from '@/shared/lib/client';
import { useGifFinds } from './useGifFinds';
import { useStickerFinds } from './useStickerFinds';

/** What `/gif` and `/sticker` find while the user types, for the list over the input. */
export const useCommandFinds = (
  channel: Channel,
  onPick: (picked: PickedFind) => void,
): NonNullable<EditorResolvers['searchWithCommand']> => {
  const onPickRef = useRef(onPick);

  useEffect(() => {
    onPickRef.current = onPick;
  });

  // The list searches again when this changes, so it can't be a new one every time.
  const pick = useCallback(({ id }: ApplicationCommand, picked: PickedFind) => {
    client.settings.recordUse('command', id);
    onPickRef.current(picked);
  }, []);

  const findGifs = useGifFinds(pick);
  const findStickers = useStickerFinds(channel, pick);

  return useCallback(
    (command, query) => {
      switch (command.untranslatedName) {
        case 'gif':
          return findGifs(command, query);

        case 'sticker':
          return findStickers(command, query);

        default:
          return undefined;
      }
    },
    [findGifs, findStickers],
  );
};
