import { intl, t } from '@discord-react/intl';
import { useGuild } from '@/shared/hooks/useEntities';
import { BANNER_HEIGHT, useBannerScroll } from '@/features/channel-list/hooks/useBannerScroll';
import styles from './ChannelList.module.css';
import { GuildChannels } from './GuildChannels';
import { GuildHeader } from './GuildHeader';

const GuildSidebar = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);
  const { headerRef, isScrolledAway, onScroll } = useBannerScroll();

  if (!guild) {
    return null;
  }

  return (
    <nav
      className={styles.sidebar}
      aria-label={intl.formatToPlainString(t.GUILD_SIDEBAR_A11Y_LABEL, { guildName: guild.name })}
    >
      <GuildHeader ref={headerRef} guild={guild} isBannerShown={!isScrolledAway} />
      <GuildChannels guild={guild} bannerHeight={guild.banner ? BANNER_HEIGHT : 0} onScroll={onScroll} />
    </nav>
  );
};

/** The key starts at the top again in another server. */
export const ChannelList = ({ guildId }: { guildId: string }) => <GuildSidebar key={guildId} guildId={guildId} />;
