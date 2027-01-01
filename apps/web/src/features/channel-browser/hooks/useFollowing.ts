import { getOverride, isPicked, type Channel, type Guild } from '@discord/core';
import { hasEveryChannel, pickEveryChannel } from '@/features/channel-browser/lib/everyChannel';
import { useCurrentUser, useGuildSettings, useMember } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** Which channels and categories the user has in their channel list. */
export const useFollowing = ({ id: guildId }: Guild) => {
  const settings = useGuildSettings(guildId);
  const member = useMember(guildId, useCurrentUser()?.id);

  const hasEverything = hasEveryChannel(settings, member);

  const openCategory = (categoryId: string | null | undefined) => {
    if (categoryId && getOverride(settings, categoryId)?.collapsed) {
      void client.guilds.setCategoryCollapsed(guildId, categoryId, false);
    }
  };

  return {
    isCategoryFollowed: (category: Channel) => isPicked(category.id, settings),

    isFollowed: (channel: Channel) => {
      return hasEverything || isPicked(channel.id, settings) || isPicked(channel.parent_id, settings);
    },

    /** Only for channels outside of followed categories. */
    toggleChannel: (channel: Channel) => {
      if (hasEverything) {
        void pickEveryChannel(guildId, { without: channel.id });

        return;
      }

      const isFollowed = isPicked(channel.id, settings);

      if (!isFollowed) {
        openCategory(channel.parent_id);
      }

      void client.guilds.setChannelsPicked(guildId, [channel.id], !isFollowed);
    },

    toggleCategory: (category: Channel) => {
      if (hasEverything) {
        void pickEveryChannel(guildId, { with: category.id });

        return;
      }

      const isFollowed = isPicked(category.id, settings);

      if (!isFollowed) {
        openCategory(category.id);
      }

      void client.guilds.setChannelsPicked(guildId, [category.id], !isFollowed);
    },
  };
};

export type Following = ReturnType<typeof useFollowing>;
