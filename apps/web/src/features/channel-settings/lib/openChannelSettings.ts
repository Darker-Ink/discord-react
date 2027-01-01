import { openLayer } from '@/features/settings';
import { focusApp } from '@/shared/lib/focusApp';
import { channelSettingsStore } from './channelSettingsStore';
import type { ChannelPageKey } from './pageList';

/** Opens the settings of a channel, category or thread over the app. */
export const openChannelSettings = (channelId: string, page: ChannelPageKey = 'overview') => {
  channelSettingsStore.setState({ channelId, page });
  focusApp();

  void openLayer(() => {
    return import('@/features/channel-settings/components/window/ChannelSettings').then(
      (module) => module.ChannelSettings,
    );
  });
};
