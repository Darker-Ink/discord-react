import { ListNavigatorProvider, ScrollerNone } from 'discord-mana';
import { useRef } from 'react';
import { useListKeys } from '@/features/guild-list/hooks/useListKeys';
import { useScrollToSelected } from '@/features/guild-list/hooks/useScrollToSelected';
import { dragHandlers } from '@/features/guild-list/lib/dragHandlers';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { FolderItem } from './FolderItem';
import { GuildItem } from './GuildItem';
import styles from './GuildList.module.css';
import { HiddenMentions } from './HiddenMentions';
import { HomeButton } from './HomeButton';
import { ListButtons } from './ListButtons';
import { ServersMenu } from './ServersMenu';
import { UnavailableServers } from './UnavailableServers';
import { UnreadPrivateChannels } from './UnreadPrivateChannels';

export const GuildList = () => {
  const { guildId, channelId } = useCurrentRoute();
  const entries = useClientStore('guildList', (state) => state.entries);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const navigator = useListKeys(scrollerRef);

  const { openContextMenu, contextMenu } = useContextMenu((props) => <ServersMenu {...props} />);

  useScrollToSelected(scrollerRef, guildId);

  return (
    <ListNavigatorProvider navigator={navigator}>
      <nav
        aria-label="Servers sidebar"
        className={styles.list}
        {...navigator.containerProps}
        onContextMenu={openContextMenu}
      >
        <ScrollerNone ref={scrollerRef} className={styles.scroller}>
          <div className={styles.items} {...dragHandlers}>
            <HomeButton isSelected={guildId === null} />
            <UnreadPrivateChannels selectedId={channelId} />
            <hr className={styles.separator} />

            <ul className={styles.items} aria-label="Servers">
              {entries.map((entry) => (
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

            <UnavailableServers />
            <ListButtons />
          </div>
        </ScrollerNone>

        <HiddenMentions scrollerRef={scrollerRef} />
      </nav>

      {contextMenu}
    </ListNavigatorProvider>
  );
};
