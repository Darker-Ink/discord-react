import { RecentActivityType, type RecentActivityEntry } from '@discord/core';
import { openSettings } from '@/features/settings';

/** Where accounts on other services are connected. */
export const openConnections = () => openSettings('connected_apps_panel');

export const openActivityPrivacy = () => openSettings('activity_privacy_panel');

/** Where the user can keep things like this entry to themselves. */
export const openEntryPrivacy = ({ content_type: type }: RecentActivityEntry) => {
  const isFromConnection = type === RecentActivityType.WatchedMedia || type === RecentActivityType.ListenedSession;

  if (isFromConnection) {
    openConnections();
  } else {
    openActivityPrivacy();
  }
};
