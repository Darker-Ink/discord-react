import { RecentActivityType, type RecentActivityEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { useConnectItem } from '@/features/recent-activity/hooks/useConnectItem';
import { getEntryLinks } from '@/features/recent-activity/lib/entryLinks';
import { EntryCard } from './EntryCard';

/** On someone else's profile, where the user can listen to or watch the same. */
export const OtherEntryCard = ({ entry }: { entry: RecentActivityEntry }) => {
  const connectItem = useConnectItem(entry);
  const { title: link } = getEntryLinks(entry);

  const playItem = link && (
    <MenuItem
      key="play"
      id="play"
      label={intl.string(
        entry.content_type === RecentActivityType.ListenedSession
          ? t.ACTIVITY_FEED_NOW_PLAYING_ACTION_PLAY_ON_SPOTIFY
          : t.WATCH_ON_CRUNCHYROLL,
      )}
      action={() => void window.open(link, '_blank', 'noopener,noreferrer')}
    />
  );

  const item = connectItem ?? playItem;

  return <EntryCard entry={entry} menuItems={item ? [item] : []} />;
};
