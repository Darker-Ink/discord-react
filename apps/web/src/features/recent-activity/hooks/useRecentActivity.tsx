import { getRecentActivity, type Activity } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { UserProfileRecentActivity } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { OtherEntryCard } from '@/features/recent-activity/components/OtherEntryCard';
import { OwnerEntryCard } from '@/features/recent-activity/components/OwnerEntryCard';
import { HelpLink } from '@/shared/components/ExternalLink';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePresence } from '@/shared/hooks/usePresence';
import { client } from '@/shared/lib/client';

interface RecentActivityUser {
  id: string;
  bot?: boolean;
}

const LEARN_MORE_ARTICLE = '7931156448919';

/** What someone did in the last weeks, for the full profile. It loads it, but bots have none. */
export const useRecentActivity = ({ id: userId, bot: isBot }: RecentActivityUser, isOwn: boolean) => {
  const loadable = useClientStore('recentActivity', ({ entries }) => entries[userId]);
  const activities = usePresence(userId)?.activities as Activity[] | undefined;

  useEffect(() => {
    if (!isBot) {
      void client.recentActivity.load(userId);
    }
  }, [userId, isBot]);

  return useMemo((): UserProfileRecentActivity | undefined => {
    if (isBot) {
      return undefined;
    }

    const entries = getRecentActivity(loadable?.value ?? [], activities);
    const Card = isOwn ? OwnerEntryCard : OtherEntryCard;

    return {
      cards: entries.map((entry) => <Card key={entry.id} entry={entry} />),
      isLoading: loadable?.isLoading ?? true,

      introText:
        isOwn &&
        intl.format(t.USER_RECENT_ACTIVITY_LEARN_MORE, {
          learnMoreHook: (text, key) => (
            <HelpLink key={key} article={LEARN_MORE_ARTICLE}>
              {text}
            </HelpLink>
          ),
        }),
    };
  }, [loadable, activities, isOwn, isBot]);
};
