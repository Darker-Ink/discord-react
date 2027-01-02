import { hasFavoritesPage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ListNavigatorProvider, ScrollerThin, useJumpSectionProps } from 'discord-mana';
import { useRef } from 'react';
import { useRoute } from 'wouter';
import { useListKeys } from '@/features/guild-list/hooks/useListKeys';
import { useScrollToSelected } from '@/features/guild-list/hooks/useScrollToSelected';
import { useVisitedGuildIds } from '@/features/guild-list/hooks/useVisitedGuildIds';
import { dragHandlers } from '@/features/guild-list/lib/dragHandlers';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { DISCOVERY_ROUTE, FAVORITES, PENDING_SERVER_ROUTE } from '@/shared/lib/routes';
import { FavoritesButton } from '@/features/favorites/components/FavoritesButton';
import { FolderItem } from './FolderItem';
import { GuildItem } from './GuildItem';
import styles from './GuildList.module.css';
import { HiddenMentions } from './HiddenMentions';
import { HomeButton } from './HomeButton';
import { ListButtons } from './ListButtons';
import { PendingServers } from './PendingServers';
import { RestrictedServers } from './RestrictedServers';
import { UnavailableServers } from './UnavailableServers';
import { UnreadPrivateChannels } from './UnreadPrivateChannels';

export const GuildList = () => {
  const { guildId: openGuildId, channelId, isFavorites } = useCurrentRoute();
  const guildId = isFavorites ? FAVORITES : openGuildId;
  const hasFavorites = useClientStore('userSettings', ({ settings }) => hasFavoritesPage(settings?.favorites));
  const [isDiscovering] = useRoute(DISCOVERY_ROUTE);
  const [isPending] = useRoute(PENDING_SERVER_ROUTE);
  const entries = useClientStore('guildList', (state) => state.entries);
  const visitedIds = useVisitedGuildIds();
  const memberEntries = visitedIds.length === 0 ? entries : entries.filter(({ id }) => !visitedIds.includes(id));
  const scrollerRef = useRef<HTMLDivElement>(null);
  const navigator = useListKeys(scrollerRef);

  useScrollToSelected(scrollerRef, guildId);

  return (
    <ListNavigatorProvider navigator={navigator}>
      <nav
        aria-label={intl.string(t.GUILDS_BAR_A11Y_LABEL)}
        className={styles.list}
        {...navigator.containerProps}
        {...useJumpSectionProps()}
      >
        <ScrollerThin ref={scrollerRef} fade className={styles.scroller}>
          <div className={styles.items} {...dragHandlers}>
            <HomeButton isSelected={guildId === null && !isDiscovering && !isPending} />
            <UnreadPrivateChannels selectedId={channelId} />

            {visitedIds.map((id) => (
              <GuildItem key={id} guildId={id} isSelected={id === guildId} />
            ))}

            <PendingServers />
            {(hasFavorites || isFavorites) && <FavoritesButton isSelected={isFavorites} />}
            <hr className={styles.separator} />

            <ul className={styles.items} aria-label={intl.string(t.SERVERS)}>
              {memberEntries.map((entry) => (
                <li key={entry.id}>
                  {entry.type === 'folder' ? (
                    <FolderItem
                      folder={entry}
                      selectedGuildId={guildId && entry.guildIds.includes(guildId) ? guildId : null}
                    />
                  ) : (
                    <GuildItem guildId={entry.id} isSelected={entry.id === guildId} />
                  )}
                </li>
              ))}
            </ul>

            <RestrictedServers />
            <UnavailableServers />
            <ListButtons />
          </div>
        </ScrollerThin>

        <HiddenMentions scrollerRef={scrollerRef} />
      </nav>
    </ListNavigatorProvider>
  );
};
