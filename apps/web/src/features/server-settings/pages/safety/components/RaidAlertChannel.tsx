import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelType } from 'discord-api-types/v10';
import { SearchableSelect } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { getAlertChannelId } from '@/features/server-settings/pages/safety/lib/raidAlerts';
import { saveOrTell } from '@/features/server-settings/pages/safety/lib/saveSafety';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { getChannelLabel } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';
import styles from './RaidAlertChannel.module.css';

export const RaidAlertChannel = () => {
  const guild = useOpenGuild();
  const groups = useChannelGroups(guild.id);

  const options = groups
    .flatMap(({ channels }) => channels)
    .filter((channel) => channel.type === ChannelType.GuildText)
    .filter(({ id }) => client.permissions.canInChannel(id, Permissions.SendMessages))
    .map((channel) => ({ id: channel.id, value: channel.id, label: getChannelLabel(channel) }));

  const change = (channelId: unknown) => {
    if (channelId !== guild.safety_alerts_channel_id) {
      void saveOrTell(guild.id, { safety_alerts_channel_id: channelId as string | null });
    }
  };

  return (
    <div className={styles.channel}>
      <SearchableSelect
        selectionMode="single"
        label={intl.string(t.GUILD_ANTIRAID_SAFETY_CHANNEL_TITLE)}
        helperText={intl.string(t.GUILD_SETTINGS_SAFETY_NOTIFICATIONS_CHANNEL_DESCRIPTION)}
        options={options}
        maxOptionsVisible={5}
        value={getAlertChannelId(guild)}
        onSelectionChange={change}
      />
    </div>
  );
};
