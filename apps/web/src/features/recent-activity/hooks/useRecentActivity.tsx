import { HelpArticle, getRecentActivity, type Activity } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { profiles } from '@discord/settings';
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

/** What someone did in the last weeks, for the full profile. It loads it, but bots have none. */
export const useRecentActivity = ({ id: userId, bot: isBot = false }: RecentActivityUser, isOwn: boolean) => {
  const areActivitiesShown = profiles.use('activities');
  const isHidden = isBot || (!areActivitiesShown && !isOwn);
  const loadable = useClientStore('recentActivity', ({ entries }) => entries[userId]);
  const activities = usePresence(userId)?.activities as Activity[] | undefined;

  useEffect(() => {
    if (!isHidden) {
      void client.recentActivity.load(userId);
    }
  }, [userId, isHidden]);

  return useMemo((): UserProfileRecentActivity | undefined => {
    if (isHidden) {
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
            <HelpLink key={key} article={HelpArticle.RecentActivity}>
              {text}
            </HelpLink>
          ),
        }),
    };
  }, [loadable, activities, isOwn, isHidden]);
};
