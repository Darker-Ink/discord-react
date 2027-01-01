import { intl, t } from '@discord/i18n';
import { Switch, Text, TextIcon } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import {
  getAlertChannelId,
  hasRaidAlerts,
  setRaidAlerts,
} from '@/features/server-settings/pages/safety/lib/raidAlerts';
import { useChannel } from '@/shared/hooks/useEntities';
import { SafetyItem } from './SafetyItem';
import { ValuePill } from './ValuePill';

interface RaidAlertsProps {
  /** Names the channel, when it can't be seen below. */
  showsChannel?: boolean;
}

/** Tells moderators when more people than usual join or send direct messages. */
export const RaidAlerts = ({ showsChannel = false }: RaidAlertsProps) => {
  const guild = useOpenGuild();
  const channelId = getAlertChannelId(guild);
  const channel = useChannel(channelId);
  const isOn = hasRaidAlerts(guild);

  return (
    <SafetyItem
      title={intl.string(t.GUILD_SETTINGS_SAFETY_RAID_ALERTS_TITLE)}
      description={intl.string(t.GUILD_SETTINGS_SAFETY_RAID_ALERTS_DESCRIPTION)}
      control={
        <Switch
          label={intl.string(t.GUILD_SETTINGS_SAFETY_RAID_ALERTS_TITLE)}
          hideLabel
          checked={isOn}
          disabled={!isOn && channelId === null}
          onChange={() => void setRaidAlerts(guild, !isOn)}
        />
      }
    >
      {channelId === null && (
        <Text variant="body-sm/medium" color="text-subtle">
          {intl.string(t.GUILD_SETTINGS_SAFETY_ACTIVITY_ALERTS_CHANNEL_REQUIRED)}
        </Text>
      )}

      {showsChannel && channelId !== null && (
        <ValuePill>
          <TextIcon size="xxs" color="currentColor" /> {channel?.name}
        </ValuePill>
      )}
    </SafetyItem>
  );
};
