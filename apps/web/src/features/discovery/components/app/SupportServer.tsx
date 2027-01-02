import type { DirectoryApplication } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Clickable,
  GuildIcon,
  Heading,
  isThemeLight,
  Text,
  useGuildProfileAssets,
  UserIcon,
  useThemeContext,
} from 'discord-mana';
import darkSplash from '@/features/discovery/assets/discovery-splash-dark.svg';
import lightSplash from '@/features/discovery/assets/discovery-splash-light.svg';
import { visitServer } from '@/features/discovery/lib/enterServer';
import { ServerBadge } from '@/features/guilds/components/ServerBadge';
import styles from './SupportServer.module.css';

const SPLASH_WIDTH = 192;

/** Where the people who made the app help with it. */
export const SupportServer = ({ guild }: { guild: NonNullable<DirectoryApplication['guild']> }) => {
  const assets = useGuildProfileAssets();
  const { theme } = useThemeContext();

  const splash =
    guild.discovery_splash &&
    assets.guildDiscoverySplashURL({
      guildId: guild.id,
      splash: guild.discovery_splash,
      size: SPLASH_WIDTH * window.devicePixelRatio,
    });

  return (
    <Clickable
      className={styles.card}
      aria-label={intl.string(t.APP_DIRECTORY_JOIN_SERVER_LABEL)}
      onClick={() => void visitServer(guild.id)}
    >
      <div className={styles.head}>
        <img className={styles.splash} src={splash || (isThemeLight(theme) ? lightSplash : darkSplash)} alt="" />

        <div className={styles.icon}>
          <GuildIcon guild={guild} size="Large" />
        </div>
      </div>

      <div className={styles.details}>
        <div className={styles.name}>
          <ServerBadge features={guild.features} className={styles.badge} />

          <Heading variant="heading-sm/semibold" lineClamp={1}>
            {guild.name}
          </Heading>
        </div>

        <Text className={styles.description} variant="body-sm/normal" color="text-default" lineClamp={2}>
          {guild.description}
        </Text>

        <div className={styles.members}>
          <UserIcon size="xs" color="currentColor" />

          <Text variant="body-xs/normal" color="text-default">
            {intl.format(t.INSTANT_INVITE_GUILD_MEMBERS_TOTAL, { count: guild.approximate_member_count ?? 0 })}
          </Text>
        </div>
      </div>
    </Clickable>
  );
};
