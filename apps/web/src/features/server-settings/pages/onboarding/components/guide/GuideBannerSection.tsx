import { GuildFeature, PowerupSku, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Clickable, Heading, Text } from 'discord-mana';
import { selectImage } from '@/features/account/lib/imageModals';
import { UnlockButton, UnlockMark, useUnlock } from '@/features/boosts';
import { saveGuild } from '@/features/server-settings/lib/saveGuild';
import { BackgroundBox } from '@/features/server-settings/pages/boost-perks/components/BackgroundBox';
import { MAX_BACKGROUND_SIZE } from '@/features/server-settings/pages/boost-perks/lib/backgroundSize';
import { getGuideHeaderURL } from '@/shared/lib/cdn';
import styles from './GuideBannerSection.module.css';

/** The picture at the top of the guide, for servers with enough boosts. It's saved right away. */
export const GuideBannerSection = ({ guild }: { guild: Guild }) => {
  const isUnlocked = guild.features.includes(GuildFeature.Banner);
  const unlock = useUnlock(guild.id, PowerupSku.Level2);

  const change = (header: string | null) => void saveGuild(guild.id, { home_header: header }).catch(() => undefined);

  const pick = () => {
    void selectImage.open({ shape: 'homeHeader', maxSize: MAX_BACKGROUND_SIZE, onSelect: change });
  };

  const box = (
    <BackgroundBox
      url={getGuideHeaderURL(guild)}
      hint={t.GUILD_SETTINGS_CHANGE_HOME_HEADER}
      onPick={isUnlocked ? pick : undefined}
      onRemove={() => change(null)}
    />
  );

  return (
    <>
      <div className={styles.header}>
        <Heading className={styles.title} variant="heading-lg/semibold">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_BANNER)}
        </Heading>

        <UnlockMark
          className={styles.mark}
          guildId={guild.id}
          isUnlocked={isUnlocked}
          skuId={PowerupSku.Level2}
          level={t.PREMIUM_GUILD_TIER_2_SHORT}
        />
      </div>

      <div className={styles.explainer}>
        <Text variant="body-sm/normal" color="text-default">
          {intl.string(t.GUILD_SETTINGS_HOME_HEADER_RECOMMEND)}
        </Text>

        {isUnlocked ? (
          <Button text={intl.string(t.UPLOAD_BACKGROUND)} onClick={pick} />
        ) : (
          <UnlockButton guildId={guild.id} skuId={PowerupSku.Level2} />
        )}
      </div>

      {isUnlocked ? (
        box
      ) : (
        <Clickable aria-hidden tabIndex={-1} onClick={unlock}>
          {box}
        </Clickable>
      )}
    </>
  );
};
