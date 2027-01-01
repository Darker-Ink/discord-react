import { Permissions, type Channel, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import { closeLayer, SettingsLayer } from '@/features/settings';
import { useChannelAccess } from '@/features/channel-settings/hooks/useChannelAccess';
import { useChannelPages } from '@/features/channel-settings/hooks/useChannelPages';
import { OpenChannelContext } from '@/features/channel-settings/hooks/useOpenChannel';
import { channelSettingsStore } from '@/features/channel-settings/lib/channelSettingsStore';
import type { ChannelPageKey } from '@/features/channel-settings/lib/pageList';
import { resetChannelDrafts } from '@/features/channel-settings/lib/pages';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';

const EDITING = [Permissions.ManageChannels, Permissions.ManageRoles, Permissions.ManageWebhooks];

const ChannelSettingsWindow = ({ channel, guild }: { channel: Channel; guild: Guild }) => {
  const page = useStore(channelSettingsStore, (state) => state.page);
  const parent = useChannel(channel.parent_id);
  const access = useChannelAccess(channel);
  const groups = useChannelPages(channel, parent, access);
  const canOpen = access.canManage || EDITING.some(access.can);
  const open = useMemo(() => ({ channel, guild, parent }), [channel, guild, parent]);

  useLayoutEffect(resetChannelDrafts, []);

  useEffect(() => {
    if (!canOpen) {
      closeLayer();
    }
  }, [canOpen]);

  return (
    <OpenChannelContext value={open}>
      <SettingsLayer
        title={intl.string(t.CHANNEL_SETTINGS)}
        groups={groups}
        page={page}
        onPageChange={(key) => channelSettingsStore.setState({ page: key as ChannelPageKey })}
        onClose={closeLayer}
      />
    </OpenChannelContext>
  );
};

/** What `openChannelSettings` opens. It closes when the channel is gone. */
export const ChannelSettings = () => {
  const channelId = useStore(channelSettingsStore, (state) => state.channelId);
  const channel = useChannel(channelId);
  const guild = useGuild(channel?.guild_id);
  const isGone = !channel || !guild;

  useEffect(() => {
    if (isGone) {
      closeLayer();
    }
  }, [isGone]);

  return channel && guild && <ChannelSettingsWindow channel={channel} guild={guild} />;
};
