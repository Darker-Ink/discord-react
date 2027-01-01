import { GuildFeature, HelpArticle, PowerupSku, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { selectImage } from '@/features/account/lib/imageModals';
import { useUnlock } from '@/features/boosts';
import { MAX_BACKGROUND_SIZE } from '@/features/server-settings/pages/boost-perks/lib/backgroundSize';
import { boostPerksDraft } from '@/features/server-settings/pages/boost-perks/lib/boostPerksValues';
import { getGuildBannerURL } from '@/shared/lib/cdn';
import { helpArticle } from '@/shared/lib/helpArticle';
import { BackgroundSection } from './BackgroundSection';

interface BannerSectionProps {
  guild: Guild;

  /** A hash, or a data URI for one that's new. */
  banner: string | null;

  disabled: boolean;
}

const WIDTH = 480;

/** The picture at the top of the channel list. */
export const BannerSection = ({ guild, banner, disabled }: BannerSectionProps) => {
  const canMove = guild.features.includes(GuildFeature.AnimatedBanner);
  const unlockAnimated = useUnlock(guild.id, PowerupSku.Level3);
  const isNew = banner?.startsWith('data:');

  const pick = () => {
    void selectImage.open({
      shape: 'guildBanner',
      maxSize: MAX_BACKGROUND_SIZE,

      onSelect: (image) => {
        if (image.startsWith('data:image/gif') && !canMove) {
          unlockAnimated?.();
        } else {
          boostPerksDraft.change({ banner: image });
        }
      },
    });
  };

  return (
    <BackgroundSection
      guildId={guild.id}
      title={t.FORM_LABEL_SERVER_BANNER}
      description={t.FORM_HELP_SERVER_BANNER}
      hint={intl.format(t.GUILD_SETTINGS_BANNER_RECOMMEND, { articleURL: helpArticle(HelpArticle.GuildBanner) })}
      url={isNew ? banner : getGuildBannerURL({ ...guild, banner }, WIDTH, canMove)}
      isUnlocked={guild.features.includes(GuildFeature.Banner)}
      disabled={disabled}
      skuId={PowerupSku.Level2}
      level={t.PREMIUM_GUILD_TIER_2_SHORT}
      onPick={pick}
      onRemove={() => boostPerksDraft.change({ banner: null })}
    />
  );
};
