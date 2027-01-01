import { intl, t } from '@discord/i18n';
import type { ApplicationCommand, CommandFinds } from 'discord-mana';
import { useCallback, useRef } from 'react';
import { findGifs, useFoundGifs } from '@/features/commands/lib/foundGifs';
import type { PickedFind } from '@/features/commands/lib/types';

/** What `/gif` finds. */
export const useGifFinds = (onPick: (command: ApplicationCommand, picked: PickedFind) => void) => {
  const found = useFoundGifs();
  const lastQueryRef = useRef('');

  return useCallback(
    (command: ApplicationCommand, query: string): CommandFinds | null | undefined => {
      // A search that failed isn't tried again before something else is typed.
      if (lastQueryRef.current !== query) {
        lastQueryRef.current = query;
        findGifs(query);
      }

      const gifs = found[query];

      return (
        gifs && {
          title: intl.format(t.CONTENT_MATCHING, { command: 'Gif', query }),
          layout: 'pictures',

          items: gifs.map(({ url, src, width, height }) => ({
            key: url + src,
            render: () => <img src={src} alt="" width={width} height={height} />,
          })),

          onPick: (index, isInsert) => onPick(command, { content: gifs[index].url, isInsert }),
        }
      );
    },
    [found, onPick],
  );
};
