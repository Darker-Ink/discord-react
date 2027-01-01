import {
  ChannelOverrideFlags,
  getOverride,
  isOptInEnabled,
  isPicked,
  MemberFlags,
  type Channel,
  type Guild,
} from '@discord/core';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useCurrentUser, useGuildSettings, useMember } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** Which channels and categories the user has in their channel list. */
export const useFollowing = ({ id: guildId }: Guild) => {
  const groups = useChannelGroups(guildId);
  const settings = useGuildSettings(guildId);
  const member = useMember(guildId, useCurrentUser()?.id);

  const hasPicks = Object.values(settings?.channel_overrides ?? {}).some(
    ({ flags }) => (flags ?? 0) & ChannelOverrideFlags.OptInEnabled,
  );

  const isOnboarded = ((member?.flags ?? 0) & MemberFlags.CompletedOnboarding) !== 0;

  /** They joined before there was anything to pick, so they have everything. */
  const hasEverything = !isOptInEnabled(settings) && !isOnboarded && !hasPicks;

  const openCategory = (categoryId: string | null | undefined) => {
    if (categoryId && getOverride(settings, categoryId)?.collapsed) {
      void client.guilds.setCategoryCollapsed(guildId, categoryId, false);
    }
  };

  const pickEverything = async (change: { with?: string; without?: string }) => {
    const ids = groups.flatMap(({ channels }) => channels.map(({ id }) => id)).filter((id) => id !== change.without);
    const defaults = (await client.onboarding.load(guildId).catch(() => undefined)) ?? undefined;
    const defaultIds = defaults?.enabled ? defaults.default_channel_ids : [];

    void client.guilds.setChannelsPicked(
      guildId,
      [...new Set([...ids, ...defaultIds, ...(change.with ? [change.with] : [])])],
      true,
    );
  };

  return {
    isCategoryFollowed: (category: Channel) => isPicked(category.id, settings),

    isFollowed: (channel: Channel) => {
      return hasEverything || isPicked(channel.id, settings) || isPicked(channel.parent_id, settings);
    },

    /** Only for channels outside of followed categories. */
    toggleChannel: (channel: Channel) => {
      if (hasEverything) {
        void pickEverything({ without: channel.id });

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
        void pickEverything({ with: category.id });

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
