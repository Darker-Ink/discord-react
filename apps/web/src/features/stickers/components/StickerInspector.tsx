import { intl, t } from '@discord/i18n';
import { ExpressionGuildIcon, ExpressionPickerInspector } from 'discord-mana';
import { getCoverSticker, type StickerCell } from '@/features/stickers/lib/stickerSections';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { AddStickerIcon } from './AddStickerIcon';

/** In pixels. */
const STICKER_SIZE = 28;
const COVER_SIZE = 32;

/** Names the sticker under the mouse. */
export const StickerInspector = ({ cell }: { cell: StickerCell }) => {
  const sticker = cell.type === 'sticker' ? cell.sticker : null;
  const guild = useGuild(sticker?.guild_id);

  const pack = useClientStore('stickerPacks', ({ packs }) => {
    return packs.value?.find(({ id }) => id === sticker?.pack_id);
  });

  if (!sticker) {
    return (
      <ExpressionPickerInspector
        graphicPrimary={<AddStickerIcon size={24} />}
        titlePrimary={intl.string(t.STICKER_PICKER_CREATE_STICKER_TITLE)}
      />
    );
  }

  const source = guild?.name ?? pack?.name;
  const cover = pack && getCoverSticker(pack);

  return (
    <ExpressionPickerInspector
      graphicPrimary={<StickerImage isStill sticker={sticker} size={STICKER_SIZE} />}
      titlePrimary={sticker.name}
      titleSecondary={source && intl.format(t.STICKER_FROM_SOURCE, { source })}
      graphicSecondary={
        guild ? (
          <ExpressionGuildIcon guild={{ ...guild, emojis: [] }} />
        ) : (
          cover && <StickerImage isStill sticker={cover} size={COVER_SIZE} />
        )
      }
    />
  );
};
