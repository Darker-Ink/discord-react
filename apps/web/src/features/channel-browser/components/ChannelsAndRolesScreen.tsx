import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Badge, ChannelListMagnifyingGlassIcon, HeaderBar, NumberBadge } from 'discord-mana';
import { useNewChannelIds } from '@/features/channel-browser/hooks/useNewChannelIds';
import {
  BROWSER_PAGE,
  CUSTOMIZE_PAGE,
  hasQuestions,
  openChannelBrowser,
  openCustomize,
} from '@/features/channel-browser/lib/pages';
import { BrandTabs } from '@/shared/components/BrandTabs';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ChannelBrowser } from './ChannelBrowser';
import styles from './ChannelsAndRolesScreen.module.css';
import { CustomizePage } from './customize/CustomizePage';

interface ChannelsAndRolesScreenProps {
  guild: Guild;
  page: string;
}

/** Where the members of a server pick what they get from it. */
export const ChannelsAndRolesScreen = ({ guild, page }: ChannelsAndRolesScreenProps) => {
  const { id: guildId } = guild;
  const isAsking = hasQuestions(guild);
  const tab = isAsking && page === CUSTOMIZE_PAGE ? CUSTOMIZE_PAGE : BROWSER_PAGE;
  const title = intl.string(isAsking ? t.CHANNELS_AND_ROLES : t.CHANNEL_BROWSER_TITLE);
  const channelCount = useChannelGroups(guildId).flatMap(({ channels }) => channels).length;
  const hasNewChannels = useNewChannelIds(guildId).length > 0;
  const browserLabel = intl.string(t.CHANNEL_BROWSER_TITLE);

  usePageTitle({ location: guild.name, subsection: title });

  return (
    <main className={styles.screen} aria-label={title}>
      <HeaderBar keepToastsBelow className={styles.header}>
        <HeaderBar.ChannelIcon icon={ChannelListMagnifyingGlassIcon} aria-hidden />
        <HeaderBar.Title>{title}</HeaderBar.Title>
      </HeaderBar>

      {isAsking && (
        <BrandTabs
          className={styles.tabs}
          tabClassName={styles.tab}
          selected={tab}
          onSelect={(id) => (id === CUSTOMIZE_PAGE ? openCustomize(guildId) : openChannelBrowser(guildId))}
          tabs={[
            { id: CUSTOMIZE_PAGE, label: intl.string(t.OPT_IN_GUILD_NOTICE_CTA) },
            {
              id: BROWSER_PAGE,
              'aria-label': browserLabel,
              label: (
                <>
                  {browserLabel}

                  {hasNewChannels ? (
                    <Badge type="new" variant="primary" />
                  ) : (
                    <NumberBadge count={channelCount} disableColor className={styles.count} />
                  )}
                </>
              ),
            },
          ]}
        />
      )}

      {tab === CUSTOMIZE_PAGE ? <CustomizePage guild={guild} /> : <ChannelBrowser guild={guild} />}
    </main>
  );
};
