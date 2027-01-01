import type { Channel, Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Switch, Text } from 'discord-mana';
import type { Following } from '@/features/channel-browser/hooks/useFollowing';
import { CategoryMenu } from '@/features/channel-list';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './BrowserCategory.module.css';
import { BrowserChannel } from './BrowserChannel';

interface BrowserCategoryProps {
  guild: Guild;

  /** Null for the channels above the first one. */
  category: Channel | null;

  channels: Channel[];
  following: Following;
  newIds: string[];
}

const CategoryHeader = ({ category, guild, following }: { category: Channel; guild: Guild; following: Following }) => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <CategoryMenu category={category} guildId={guild.id} onClose={onClose} />
  ));

  return (
    <div className={styles.header} onContextMenu={openContextMenu}>
      <Text className={styles.name} variant="body-lg/medium" color="text-strong" lineClamp={1}>
        {category.name}
      </Text>

      <div>
        <Switch
          label={intl.string(t.CHANNEL_BROWSER_SELECT_ALL)}
          checked={following.isCategoryFollowed(category)}
          onChange={() => following.toggleCategory(category)}
        />
      </div>

      {contextMenu}
    </div>
  );
};

export const BrowserCategory = ({ guild, category, channels, following, newIds }: BrowserCategoryProps) => (
  <>
    {category ? (
      <CategoryHeader category={category} guild={guild} following={following} />
    ) : (
      <div className={clsx(styles.header, styles.empty)}>
        <Text className={styles.name} variant="body-lg/medium" color="text-strong" lineClamp={1}>
          {intl.string(t.UNCATEGORIZED)}
        </Text>
      </div>
    )}

    <div className={styles.channels}>
      {channels.map((channel) => (
        <BrowserChannel
          key={channel.id}
          channel={channel}
          guild={guild}
          isFollowed={following.isFollowed(channel)}
          isLocked={category !== null && following.isCategoryFollowed(category)}
          isNew={newIds.includes(channel.id)}
          onToggle={() => following.toggleChannel(channel)}
        />
      ))}
    </div>
  </>
);
