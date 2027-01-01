import type { Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useFittingPopout } from '@/features/expression-sources/hooks/useFittingPopout';
import { useStickerGuild } from '@/features/expression-sources/hooks/useStickerGuild';
import { describeGuildExpression } from '@/features/expression-sources/lib/describeGuildExpression';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { GuildSection } from './GuildSection';
import { JoinButton } from './JoinButton';
import { MoreExpressions } from './MoreExpressions';
import { OtherStickers } from './OtherStickers';
import { SourceFrame, SourceLoader } from './SourceFrame';
import { SourceHeader } from './SourceHeader';

interface GuildStickerPopoutProps {
  sticker: Sticker;
  onClose: () => void;
  onResize: () => void;
}

/** A sticker of a server. */
export const GuildStickerPopout = ({ sticker, onClose, onResize }: GuildStickerPopoutProps) => {
  const { isLoading, guild, isJoined, isPublic } = useStickerGuild(sticker);
  const { guildId } = useCurrentRoute();
  const hasNitro = useNitroFeature('customStickers');
  const canJoin = hasNitro && !isJoined && isPublic;

  useFittingPopout(onResize, isLoading);

  if (isLoading) {
    return <SourceLoader />;
  }

  return (
    <SourceFrame name={sticker.name}>
      <SourceHeader
        image={<StickerImage sticker={sticker} size={48} isHovered />}
        name={sticker.name}
        description={describeGuildExpression('sticker', {
          hasNitro,
          isJoined,
          isCurrent: guildId !== null && sticker.guild_id === guildId,
          isDiscoverable: isPublic,
        })}
        button={canJoin && guild && <JoinButton guildId={guild.id} onClose={onClose} />}
      />

      {guild && (
        <GuildSection kind="sticker" guild={guild} isJoined={isJoined} hasJoinButton={canJoin} onClose={onClose}>
          {!isJoined && (
            <MoreExpressions label={intl.string(t.STICKER_POPOUT_SHOW_MORE_STICKERS)} onResize={onResize}>
              <OtherStickers stickers={guild.stickers ?? []} stickerId={sticker.id} />
            </MoreExpressions>
          )}
        </GuildSection>
      )}
    </SourceFrame>
  );
};
