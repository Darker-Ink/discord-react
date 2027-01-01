import { notifications } from '@discord/settings';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFriendRequestCount } from '@/shared/hooks/useFriendRequestCount';
import { setTitleBadge } from '@/shared/lib/pageTitle';
import { showDesktopBadge } from './desktopBadge';
import { drawFaviconBadge } from './faviconBadge';

/** Mentions and friend requests. -1 when there are none, but something else is unread. */
const useBadgeCount = () => {
  const showsUnread = notifications.use('unreadBadge');
  const messages = useClientStore('privateChannels', ({ mentionCount }) => mentionCount);
  const requests = useFriendRequestCount();

  const isUnread = useClientStore('guildUnreads', ({ unreads }) =>
    Object.values(unreads).some((guild) => guild.isUnread),
  );

  const mentions = useClientStore('guildUnreads', ({ unreads }) => {
    return Object.values(unreads)
      .flatMap(({ channels }) => Object.values(channels))
      .reduce((sum, { mentionCount, isLowImportance }) => sum + (isLowImportance ? 0 : mentionCount), 0);
  });

  return messages + requests + mentions || (isUnread && showsUnread ? -1 : 0);
};

const showBadge = (count: number) => {
  if (window.desktop) {
    showDesktopBadge(count);
  } else {
    setTitleBadge(count);
    void drawFaviconBadge(count);
  }
};

/** Shows what's new in the title and icon of the tab, or on the icon of the desktop app. */
export const useBadge = () => {
  const count = useBadgeCount();

  useEffect(() => showBadge(count), [count]);
  useEffect(() => () => showBadge(0), []);
};
