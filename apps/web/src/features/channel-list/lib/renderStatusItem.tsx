import { ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { channelModals } from '@/features/channels';
import { client } from '@/shared/lib/client';
import { canSetStatus } from './voiceSubtitle';

interface StatusItemOptions {
  status: string | undefined;
  isConnected: boolean;
  canManage: boolean;
}

/** Who's in a voice channel can change its status. From outside, moderators can only remove it. */
export const renderStatusItem = (channel: Channel, { status, isConnected, canManage }: StatusItemOptions) => {
  if (channel.type !== ChannelType.GuildVoice) {
    return null;
  }

  if (isConnected) {
    return (
      canSetStatus(channel.id) && (
        <MenuItem
          id="set-status"
          label={intl.string(t.VOICE_CHANNEL_SET_STATUS_MENU_ITEM)}
          action={() => void channelModals.voiceStatus.open({ channel, status })}
        />
      )
    );
  }

  return (
    status &&
    canManage && (
      <MenuItem
        id="clear-status"
        label={intl.string(t.VOICE_CHANNEL_CLEAR_STATUS)}
        action={() => void client.voice.setChannelStatus(channel.id, null).catch(() => undefined)}
      />
    )
  );
};
