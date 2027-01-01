import { Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, Button, PlusSmallIcon, SearchBar } from 'discord-mana';
import { useState, type KeyboardEvent } from 'react';
import { useFollowing } from '@/features/channel-browser/hooks/useFollowing';
import { useNewChannelIds } from '@/features/channel-browser/hooks/useNewChannelIds';
import { searchChannels } from '@/features/channel-browser/lib/searchChannels';
import { openCreateChannel } from '@/features/channels';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { BrowserCategory } from './BrowserCategory';
import styles from './ChannelBrowser.module.css';

/** Every channel of a server, to choose which ones are in the channel list. */
export const ChannelBrowser = ({ guild }: { guild: Guild }) => {
  const [query, setQuery] = useState('');
  const groups = searchChannels(useChannelGroups(guild.id), guild, query.trim());
  const following = useFollowing(guild);
  const newIds = useNewChannelIds(guild.id);
  const { can } = useGuildPermissions(guild.id);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setQuery('');
      event.currentTarget.blur();
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <SearchBar
          size="sm"
          query={query}
          placeholder={intl.string(t.CHANNEL_BROWSER_SEARCH_PLACEHOLDER)}
          onChange={setQuery}
          onClear={() => setQuery('')}
          onKeyDown={onKeyDown}
        />

        {can(Permissions.ManageChannels) && (
          <Button
            size="sm"
            icon={PlusSmallIcon}
            text={intl.string(t.CREATE)}
            onClick={() => openCreateChannel(guild.id)}
          />
        )}
      </div>

      <AdvancedScrollerThin orientation="vertical">
        <div className={styles.list}>
          {groups.map(({ category, channels }) => (
            <BrowserCategory
              key={category?.id ?? 'none'}
              guild={guild}
              category={category}
              channels={channels}
              following={following}
              newIds={newIds}
            />
          ))}
        </div>
      </AdvancedScrollerThin>
    </div>
  );
};
