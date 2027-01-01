import type { Guild } from '@discord/core';
import { useDefaultChannels } from '@/features/server-settings/pages/onboarding/hooks/useDefaultChannels';
import { usePopularChannels } from '@/features/server-settings/pages/onboarding/hooks/usePopularChannels';
import { useSavedOnboarding } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { CategoryRow } from './CategoryRow';
import { ChannelRow } from './ChannelRow';

/** All channels of the server, to tick the ones that new members get. */
export const ChannelList = ({ guild }: { guild: Guild }) => {
  const groups = useChannelGroups(guild.id);
  const ids = useDefaultChannels(guild.id);
  const popular = usePopularChannels(guild, useSavedOnboarding(guild.id).enabled);

  return (
    <div>
      {groups
        .filter(({ channels }) => channels.length > 0)
        .map(({ category, channels }) => {
          const hasWholeCategory = category !== null && ids.has(category.id);

          return (
            <div key={category?.id ?? 'none'}>
              <CategoryRow guild={guild} category={category} isPicked={hasWholeCategory} />

              {channels.map((channel, index) => (
                <ChannelRow
                  key={channel.id}
                  guild={guild}
                  channel={channel}
                  isPicked={hasWholeCategory || ids.has(channel.id)}
                  isLocked={hasWholeCategory}
                  isPopular={popular.includes(channel)}
                  isFirst={index === 0}
                  isLast={index === channels.length - 1}
                />
              ))}
            </div>
          );
        })}
    </div>
  );
};
