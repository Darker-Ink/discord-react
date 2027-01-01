import { intl, t } from '@discord/i18n';
import { lists } from '@discord/settings';
import { useUnreadPrivateChannels } from '@/features/guild-list/hooks/useUnreadPrivateChannels';
import { PrivateChannelItem } from './PrivateChannelItem';
import styles from './GuildList.module.css';

export const UnreadPrivateChannels = ({ selectedId }: { selectedId: string | null }) => {
  const channels = useUnreadPrivateChannels();
  const areShown = lists.use('unreadDirectMessages');

  if (!areShown || channels.length === 0) {
    return null;
  }

  return (
    <ul className={styles.items} aria-label={intl.string(t.DIRECT_MESSAGES)}>
      {channels.map((channel) => (
        <li key={channel.id}>
          <PrivateChannelItem channel={channel} isSelected={channel.id === selectedId} />
        </li>
      ))}
    </ul>
  );
};
