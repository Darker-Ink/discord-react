import type { Channel, Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ApplicationCommand, CommandFinds } from 'discord-mana';
import { useCallback } from 'react';
import type { PickedFind } from '@/features/commands/lib/types';
import { findStickers, useStickerLock } from '@/features/stickers';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const MAX_STICKERS = 8;
const SIZE = 40;

/** What was found when it isn't the name. */
const getMatchedTag = ({ name, tags }: Sticker, query: string) => {
  const text = query.toLocaleLowerCase();

  if (name.toLocaleLowerCase().includes(text)) {
    return undefined;
  }

  return tags
    ?.split(',')
    .find((tag) => tag.trim().toLocaleLowerCase().includes(text))
    ?.trim();
};

/** What `/sticker` finds, of the stickers that the user can send. */
export const useStickerFinds = (
  channel: Channel,
  onPick: (command: ApplicationCommand, picked: PickedFind) => void,
) => {
  const getLock = useStickerLock(channel);
  const packs = useClientStore('stickerPacks', (state) => state.packs.value);
  const guilds = useClientStore('guilds', (state) => state.guilds);

  return useCallback(
    (command: ApplicationCommand, query: string): CommandFinds | undefined => {
      // Nothing happens when they're there already.
      client.expressions.loadStickerPacks().catch(() => undefined);

      const stickers = findStickers(query)
        .filter((sticker) => getLock(sticker) === null)
        .slice(0, MAX_STICKERS);

      const getGroup = ({ guild_id: guildId, pack_id: packId }: Sticker) => {
        return guildId ? guilds[guildId]?.name : packs?.find(({ id }) => id === packId)?.name;
      };

      if (stickers.length === 0) {
        return undefined;
      }

      return {
        title: intl.formatToPlainString(t.STICKERS_MATCHING, { prefix: query }),
        layout: 'rows',

        items: stickers.map((sticker) => {
          const tag = getMatchedTag(sticker, query);

          return {
            key: sticker.id,
            render: (isActive) => <StickerImage sticker={sticker} size={SIZE} isHovered={isActive} />,
            name: sticker.name,
            note: tag && intl.formatToPlainString(t.AUTOCOMPLETE_STICKERS_QUERY_MATCH, { queryMatch: tag }),
            group: getGroup(sticker),
          };
        }),

        onPick: (index) => onPick(command, { content: '', sticker: stickers[index] }),
      };
    },
    [getLock, packs, guilds, onPick],
  );
};
