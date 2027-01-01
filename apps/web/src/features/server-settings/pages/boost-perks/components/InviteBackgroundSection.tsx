import { GuildFeature, HelpArticle, PowerupSku, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useRef } from 'react';
import { fileTooBig } from '@/features/account/lib/imageModals';
import { MAX_BACKGROUND_SIZE } from '@/features/server-settings/pages/boost-perks/lib/backgroundSize';
import { boostPerksDraft } from '@/features/server-settings/pages/boost-perks/lib/boostPerksValues';
import { IMAGE_TYPES } from '@/shared/components/ImageUpload';
import { readImage } from '@/shared/components/ImageUpload/readImage';
import { getGuildSplashURL } from '@/shared/lib/cdn';
import { helpArticle } from '@/shared/lib/helpArticle';
import { BackgroundSection } from './BackgroundSection';

interface InviteBackgroundSectionProps {
  guild: Guild;

  /** A hash, or a data URI for one that's new. */
  splash: string | null;

  disabled: boolean;
}

const WIDTH = 480;

/** The picture behind an invite. */
export const InviteBackgroundSection = ({ guild, splash, disabled }: InviteBackgroundSectionProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const isNew = splash?.startsWith('data:');

  const read = async (file: File) => {
    if (file.size > MAX_BACKGROUND_SIZE) {
      void fileTooBig.open({ maxSize: MAX_BACKGROUND_SIZE });

      return;
    }

    const image = await readImage(file);

    if (image) {
      boostPerksDraft.change({ splash: image });
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        hidden
        type="file"
        accept={IMAGE_TYPES}
        onChange={({ currentTarget: input }) => {
          const file = input.files?.[0];

          // Without this, picking the same file again does nothing.
          input.value = '';

          if (file) {
            void read(file);
          }
        }}
      />

      <BackgroundSection
        guildId={guild.id}
        title={t.GUILD_SETTINGS_SERVER_INVITE_BACKGROUND}
        description={t.GUILD_SETTINGS_SPLASH_DESCRIPTION}
        hint={intl.format(t.GUILD_SETTINGS_SPLASH_RECOMMEND, {
          articleURL: helpArticle(HelpArticle.InviteBackground),
        })}
        url={isNew ? splash : getGuildSplashURL({ id: guild.id, splash }, WIDTH)}
        isUnlocked={guild.features.includes(GuildFeature.InviteSplash)}
        disabled={disabled}
        skuId={PowerupSku.Level1}
        level={t.PREMIUM_GUILD_TIER_1_SHORT}
        onPick={() => inputRef.current?.click()}
        onRemove={() => boostPerksDraft.change({ splash: null })}
      />
    </>
  );
};
