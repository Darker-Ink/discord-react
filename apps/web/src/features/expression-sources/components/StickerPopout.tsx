import { intl, t } from '@discord/i18n';
import type { APIStickerItem } from 'discord-mana';
import { useSticker } from '@/features/expression-sources/hooks/useSticker';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import { GuildStickerPopout } from './GuildStickerPopout';
import { PackStickerPopout } from './PackStickerPopout';
import { SourceFrame, SourceLoader } from './SourceFrame';
import { SourceHeader } from './SourceHeader';

interface StickerPopoutProps {
  /** As the message has it, without where it's from. */
  sticker: APIStickerItem;

  onClose: () => void;

  /** Fits the popout in the window again. */
  onResize: () => void;
}

/** What a click on a sticker in a message shows. */
export const StickerPopout = ({ sticker: item, ...actions }: StickerPopoutProps) => {
  const sticker = useSticker(item.id);

  if (sticker?.pack_id) {
    return <PackStickerPopout sticker={sticker} packId={sticker.pack_id} {...actions} />;
  }

  if (sticker) {
    return <GuildStickerPopout sticker={sticker} {...actions} />;
  }

  if (sticker === undefined) {
    return <SourceLoader />;
  }

  return (
    <SourceFrame name={item.name} isWide>
      <SourceHeader
        image={<StickerImage sticker={item} size={48} isHovered />}
        name={item.name}
        description={intl.string(t.STICKER_POPOUT_PREMIUM_UNJOINED_PRIVATE_GUILD_DESCRIPTION)}
      />
    </SourceFrame>
  );
};
