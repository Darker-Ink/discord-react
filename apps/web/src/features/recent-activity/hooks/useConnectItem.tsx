import { RecentActivityType, type RecentActivityEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { openConnections } from '@/features/recent-activity/lib/settingsPages';
import { useClientStore } from '@/shared/hooks/useClientStore';

const SERVICES: Partial<Record<RecentActivityEntry['content_type'], { type: string; name: string }>> = {
  [RecentActivityType.ListenedSession]: { type: 'spotify', name: 'Spotify' },
  [RecentActivityType.WatchedMedia]: { type: 'crunchyroll', name: 'Crunchyroll' },
};

/** A menu item for the service an entry comes from, while the user hasn't connected an account there. */
export const useConnectItem = ({ content_type: contentType }: RecentActivityEntry) => {
  const service = SERVICES[contentType];

  const isConnected = useClientStore('account', ({ connections }) => {
    return connections.some(({ type }) => type === service?.type);
  });

  return service && !isConnected ? (
    <MenuItem
      key="connect"
      id="connect"
      label={intl.formatToPlainString(t.USER_ACTIVITY_CONNECT_PLATFORM, { platform: service.name })}
      action={openConnections}
    />
  ) : null;
};
