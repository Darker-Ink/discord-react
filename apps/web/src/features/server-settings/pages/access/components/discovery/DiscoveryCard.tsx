import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  getGuildAcronym,
  getGuildIconURL,
  isThemeLight,
  Mask,
  MaskIDs,
  Text,
  useGuildProfileAssets,
  useThemeContext,
} from 'discord-mana';
import { ServerBadge } from '@/features/guilds/components/ServerBadge';
import darkSplash from '@/features/server-settings/pages/access/assets/discovery-splash-dark.svg';
import lightSplash from '@/features/server-settings/pages/access/assets/discovery-splash-light.svg';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './DiscoveryCard.module.css';

const ICON_SIZE = 40;
const SPLASH_WIDTH = 240;

/** By the length of the letters that servers without an icon have. */
const ACRONYM_SIZES = [16, 16, 14, 14, 12, 10, 8];

const Icon = ({ guild }: { guild: Guild }) => {
  const url = getGuildIconURL({ ...guild, size: ICON_SIZE });
  const acronym = getGuildAcronym(guild.name);

  return (
    <div className={styles.icon}>
      <Mask mask={MaskIDs.SQUIRCLE} width={48} height={48}>
        <div className={styles.iconEdge}>
          <Mask mask={MaskIDs.SQUIRCLE} width={ICON_SIZE} height={ICON_SIZE}>
            {url ? (
              <img src={url} alt="" className={styles.picture} />
            ) : (
              <div className={styles.acronym}>
                <Text
                  variant="body-sm/normal"
                  color="white"
                  style={{ fontSize: ACRONYM_SIZES[acronym.length] ?? ACRONYM_SIZES.at(-1) }}
                >
                  {acronym}
                </Text>
              </div>
            )}
          </Mask>
        </div>
      </Mask>
    </div>
  );
};

interface DiscoveryCardProps {
  guild: Guild;

  /** A hash, or the data URI of a new one. */
  splash: string | null;

  description: string | null;
}

/** What people see of the server in Server Discovery. */
export const DiscoveryCard = ({ guild, splash, description }: DiscoveryCardProps) => {
  const assets = useGuildProfileAssets();
  const { theme } = useThemeContext();
  const counts = useClientStore('memberCounts', ({ guilds }) => guilds[guild.id]);

  const splashURL = splash?.startsWith('data:')
    ? splash
    : splash &&
      assets.guildDiscoverySplashURL({ guildId: guild.id, splash, size: SPLASH_WIDTH * window.devicePixelRatio });

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <img src={splashURL || (isThemeLight(theme) ? lightSplash : darkSplash)} alt="" className={styles.splash} />
        <Icon guild={guild} />
      </div>

      <div className={styles.info}>
        <div className={styles.title}>
          <ServerBadge features={guild.features} className={styles.badge} />

          <Text className={styles.name} variant="body-md/normal">
            {guild.name}
          </Text>
        </div>

        <div className={styles.about}>
          <Text className={styles.description} tag="span" variant="body-sm/normal" lineClamp={3}>
            {description}
          </Text>
        </div>

        <div className={styles.counts}>
          {counts?.online !== undefined && (
            <Text className={clsx(styles.count, styles.online)} variant="body-xs/normal">
              {intl.formatToPlainString(t.INSTANT_INVITE_GUILD_MEMBERS_ONLINE, { membersOnline: counts.online })}
            </Text>
          )}

          {counts && (
            <Text className={styles.count} variant="body-xs/normal">
              {intl.formatToPlainString(t.INSTANT_INVITE_GUILD_MEMBERS_TOTAL, { count: counts.total })}
            </Text>
          )}
        </div>
      </div>
    </div>
  );
};
