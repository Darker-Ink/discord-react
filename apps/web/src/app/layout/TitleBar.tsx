import { intl, t } from '@discord/i18n';
import { CompassIcon, FriendsIcon, GuildIcon, StarIcon, Text } from 'discord-mana';
import { useRoute } from 'wouter';
import { DISCOVERY_ROUTE, MESSAGE_REQUESTS_PATH, PENDING_SERVER_ROUTE } from '@/shared/lib/routes';
import { HistoryButtons } from '@/app/window/HistoryButtons';
import { HomeLogo } from '@/shared/components/Brand';
import { WindowButtons } from '@/shared/components/WindowButtons';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './TitleBar.module.css';
import { TitleBarButtons } from './TitleBarButtons';

const PrivateTitle = ({ isChannel }: { isChannel: boolean }) => {
  const Icon = isChannel ? HomeLogo : FriendsIcon;

  return (
    <>
      <Icon size="sm" className={styles.icon} />

      <Text variant="body-sm/medium" lineClamp={1}>
        {intl.string(isChannel ? t.DIRECT_MESSAGES : t.FRIENDS)}
      </Text>
    </>
  );
};

const DiscoveryTitle = () => (
  <>
    <CompassIcon size="sm" className={styles.icon} />

    <Text variant="body-sm/medium" lineClamp={1}>
      {intl.string(t.DISCOVER)}
    </Text>
  </>
);

const FavoritesTitle = () => (
  <>
    <StarIcon size="sm" className={styles.icon} />

    <Text variant="body-sm/medium" lineClamp={1}>
      {intl.string(t.FAVORITES_GUILD_NAME)}
    </Text>
  </>
);

const GuildTitle = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);

  return (
    guild && (
      <>
        <GuildIcon guild={guild} size={GuildIcon.Sizes.SMOL} active className={styles.icon} aria-hidden />

        <Text variant="body-sm/medium" lineClamp={1}>
          {guild.name}
        </Text>
      </>
    )
  );
};

export const TitleBar = () => {
  const { guildId, channelId, isFavorites } = useCurrentRoute();
  const isPrivate = !guildId && !isFavorites;
  const [hasNoTitle] = useRoute(MESSAGE_REQUESTS_PATH);
  const [isPending] = useRoute(PENDING_SERVER_ROUTE);
  const [isDiscovering] = useRoute(DISCOVERY_ROUTE);

  return (
    <header className={styles.bar}>
      <div className={styles.title}>
        {isFavorites && <FavoritesTitle />}
        {guildId && !isFavorites && <GuildTitle guildId={guildId} />}
        {isDiscovering && <DiscoveryTitle />}
        {isPrivate && !hasNoTitle && !isPending && !isDiscovering && <PrivateTitle isChannel={channelId !== null} />}
      </div>

      {window.desktop && <HistoryButtons />}

      <div className={styles.end}>
        <TitleBarButtons />
        <WindowButtons hasDivider />
      </div>
    </header>
  );
};
