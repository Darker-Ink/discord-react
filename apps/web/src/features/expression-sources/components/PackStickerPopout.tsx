import type { Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, Text } from 'discord-mana';
import { useFittingPopout } from '@/features/expression-sources/hooks/useFittingPopout';
import { useStickerPack } from '@/features/expression-sources/hooks/useStickerPack';
import { getOthers } from '@/features/expression-sources/lib/getOthers';
import { openStickerPack } from '@/features/stickers/lib/openedPackStore';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import styles from './PackStickerPopout.module.css';
import { SourceFrame, SourceLoader } from './SourceFrame';

const SHOWN_STICKERS = 3;

interface PackStickerPopoutProps {
  sticker: Sticker;
  packId: string;
  onClose: () => void;
  onResize: () => void;
}

/** One of Discord's own stickers, with others of its pack. */
export const PackStickerPopout = ({ sticker, packId, onClose, onResize }: PackStickerPopoutProps) => {
  const { pack, isOld } = useStickerPack(packId);
  const { channelId } = useCurrentRoute();

  useFittingPopout(onResize, pack);

  if (!pack) {
    return <SourceLoader />;
  }

  const viewPack = () => {
    onClose();

    if (channelId) {
      openStickerPack(channelId, packId);
    }
  };

  const text = isOld ? t.STICKER_POPOUT_PACK_INFO_UNAVAILABLE : t.STICKER_POPOUT_PACK_INFO_PREMIUM;

  return (
    <SourceFrame name={sticker.name} isWide>
      <div className={styles.content}>
        <Heading variant="heading-sm/semibold">{sticker.name}</Heading>
        <Text variant="body-sm/normal">{intl.format(text, { stickerPackName: pack.name })}</Text>

        <div className={styles.stickers}>
          {getOthers(pack.stickers, sticker.id)
            .slice(0, SHOWN_STICKERS)
            .map((other) => (
              <StickerImage key={other.id} sticker={other} size={80} isHovered />
            ))}
        </div>

        {!isOld && (
          <Button variant="secondary" size="sm" text={intl.string(t.STICKER_VIEW_MORE_STICKERS)} onClick={viewPack} />
        )}
      </div>
    </SourceFrame>
  );
};
