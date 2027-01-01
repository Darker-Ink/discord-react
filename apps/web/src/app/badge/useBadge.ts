import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { setTitleBadge } from '@/shared/lib/pageTitle';
import { drawFaviconBadge } from './faviconBadge';

/** Mentions and friend requests. -1 when there are none, but something else is unread. */
const useBadgeCount = () => {
  const messages = useClientStore('privateChannels', ({ mentionCount }) => mentionCount);
  const requests = useClientStore('friends', ({ incoming }) => incoming.length);

  const isUnread = useClientStore('guildUnreads', ({ unreads }) =>
    Object.values(unreads).some((guild) => guild.isUnread),
  );

  const mentions = useClientStore('guildUnreads', ({ unreads }) => {
    return Object.values(unreads)
      .flatMap(({ channels }) => Object.values(channels))
      .reduce((sum, { mentionCount, isLowImportance }) => sum + (isLowImportance ? 0 : mentionCount), 0);
  });

  return messages + requests + mentions || (isUnread ? -1 : 0);
};

/** Shows what's new in the title and icon of the tab. */
export const useBadge = () => {
  const count = useBadgeCount();

  useEffect(() => {
    setTitleBadge(count);
    void drawFaviconBadge(count);
  }, [count]);

  useEffect(
    () => () => {
      setTitleBadge(0);
      void drawFaviconBadge(0);
    },
    [],
  );
};
