import { hasInsights, type Guild, type GuildInsights } from '@discord/core';
import { useEffect, useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** How the last week of the server was. Small servers don't have it. */
export const useInsights = (guild: Guild) => {
  const [loaded, setLoaded] = useState<{ guildId: string; insights: GuildInsights } | null>(null);
  const memberCount = useClientStore('memberCounts', ({ guilds }) => guilds[guild.id]?.total) ?? 0;
  const isBigEnough = hasInsights(guild, memberCount);

  useEffect(() => {
    let isOld = false;

    if (isBigEnough) {
      void client.insights.get(guild.id).then((insights) => {
        if (!isOld) {
          setLoaded({ guildId: guild.id, insights });
        }
      });
    }

    return () => {
      isOld = true;
    };
  }, [guild.id, isBigEnough]);

  return { isBigEnough, insights: isBigEnough && loaded?.guildId === guild.id ? loaded.insights : null };
};
