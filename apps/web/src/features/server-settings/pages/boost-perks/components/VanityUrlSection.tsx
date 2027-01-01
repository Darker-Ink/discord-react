import { GuildFeature, HelpArticle, PowerupSku, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useEffect } from 'react';
import { INVITE_HOST, UnlockButton } from '@/features/boosts';
import { StreamerModeNotice } from '@/features/settings';
import { loadVanityUrl, useVanityUrl } from '@/features/server-settings/pages/boost-perks/lib/vanityUrlStore';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { helpArticle } from '@/shared/lib/helpArticle';
import { PerkHeading } from './PerkHeading';
import { VanityUrlCard } from './VanityUrlCard';
import styles from './VanityUrlSection.module.css';

/** An invite link with a name that the server picks. */
export const VanityUrlSection = ({ guild: { id, features } }: { guild: Guild }) => {
  const isUnlocked = features.includes(GuildFeature.VanityURL);
  const link = useVanityUrl(id);
  const url = `${INVITE_HOST}${link?.code}`;

  useEffect(() => {
    void loadVanityUrl(id);
  }, [id]);

  if (useStreamerMode('hidesInvites')) {
    return <StreamerModeNotice />;
  }

  return (
    <div>
      <PerkHeading
        guildId={id}
        title={t.VANITY_URL}
        isUnlocked={isUnlocked}
        skuId={PowerupSku.VanityUrl}
        level={t.PREMIUM_GUILD_TIER_3_SHORT}
      />

      <Text className={styles.description} variant="body-sm/medium" color="text-subtle">
        {intl.format(t.VANITY_URL_SETTING_DESCRIPTION, { helpCenterArticle: helpArticle(HelpArticle.VanityUrl) })}
      </Text>

      {isUnlocked ? (
        <VanityUrlCard link={link} />
      ) : (
        <div className={styles.button}>
          <UnlockButton guildId={id} skuId={PowerupSku.VanityUrl} />
        </div>
      )}

      {link?.code && (
        <Text className={styles.link} variant="body-sm/medium" color="text-subtle">
          {intl.format(t.VANITY_URL_HELP_EXTENDED_LINK, { urlText: url, urlValue: url })}
        </Text>
      )}
    </div>
  );
};
