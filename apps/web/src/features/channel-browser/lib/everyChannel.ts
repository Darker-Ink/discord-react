import {
  ChannelOverrideFlags,
  isCategory,
  isOptInEnabled,
  isThread,
  MemberFlags,
  type GuildSettings,
  type Member,
} from '@discord/core';
import { client } from '@/shared/lib/client';

/** They joined before there was anything to pick, so they have everything. */
export const hasEveryChannel = (settings: GuildSettings | undefined, member: Member | undefined) => {
  const hasPicks = Object.values(settings?.channel_overrides ?? {}).some(
    ({ flags }) => (flags ?? 0) & ChannelOverrideFlags.OptInEnabled,
  );

  const isOnboarded = ((member?.flags ?? 0) & MemberFlags.CompletedOnboarding) !== 0;

  return !isOptInEnabled(settings) && !isOnboarded && !hasPicks;
};

/** From then on, channels that are added later don't show by themselves. */
export const pickEveryChannel = async (guildId: string, change: { with?: string; without?: string } = {}) => {
  const channels = Object.values(client.stores.channels.getState().byGuild[guildId] ?? {});

  const ids = channels
    .filter((channel) => !isCategory(channel) && !isThread(channel) && client.permissions.canView(channel))
    .map(({ id }) => id)
    .filter((id) => id !== change.without);

  const defaults = (await client.onboarding.load(guildId).catch(() => undefined)) ?? undefined;
  const defaultIds = defaults?.enabled ? defaults.default_channel_ids : [];

  void client.guilds.setChannelsPicked(
    guildId,
    [...new Set([...ids, ...defaultIds, ...(change.with ? [change.with] : [])])],
    true,
  );
};

/** Goes back and forth between every channel and the picked ones. */
export const toggleAllChannels = (guildId: string) => {
  const { stores } = client;
  const settings = stores.guildSettings.getState().settings[guildId];
  const member = stores.members.getState().members[guildId]?.[stores.currentUser.getState().user?.id ?? ''];

  if (hasEveryChannel(settings, member)) {
    void pickEveryChannel(guildId);
  } else {
    void client.guilds.setAllChannelsShown(guildId, isOptInEnabled(settings));
  }
};
