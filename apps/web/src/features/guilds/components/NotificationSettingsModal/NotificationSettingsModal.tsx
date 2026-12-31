import type { APIGuild } from 'discord-api-types/v10';
import { Divider, Modal, Stack, type ModalRenderProps } from 'discord-mana';
import { useNotificationSettings } from '@/features/guilds/hooks/useNotificationSettings';
import type { GuildNotificationSettings } from '@/features/guilds/lib/notificationSettings';
import type { ChannelSummary } from '@/shared/lib/channels';
import { ChannelOverrides } from './ChannelOverrides';
import { LevelSection } from './LevelSection';
import { MuteSection } from './MuteSection';
import { OtherSection } from './OtherSection';
import { RaidAlertSection, type RaidAlertSettings } from './RaidAlertSection';

interface NotificationSettingsModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name'>;
  memberCount?: number;

  /** All of the server's channels, in the order to show them. */
  channels: ChannelSummary[];

  settings: GuildNotificationSettings;

  /** Accounts with the newer notifications can pick what marks a channel as unread. */
  hasUnreadSettings?: boolean;

  /** Only for people who can handle raids in this server. */
  raidAlerts?: RaidAlertSettings;

  onRaidAlertsChange?: (settings: RaidAlertSettings) => unknown;
}

export const NotificationSettingsModal = ({
  guild,
  memberCount = 0,
  channels,
  settings: initialSettings,
  hasUnreadSettings = true,
  raidAlerts,
  onRaidAlertsChange,
  ...modalProps
}: NotificationSettingsModalProps) => {
  const state = useNotificationSettings(guild.id, initialSettings);

  return (
    <Modal
      {...modalProps}
      title="Notification Settings"
      actions={[{ text: 'Done', variant: 'primary', onClick: modalProps.onClose }]}
    >
      <Stack gap={20}>
        <MuteSection {...state} guildName={guild.name} />
        <Divider />
        <LevelSection {...state} memberCount={memberCount} hasUnreadSettings={hasUnreadSettings} />
        <Divider />

        {raidAlerts && (
          <>
            <RaidAlertSection settings={raidAlerts} onChange={onRaidAlertsChange} />
            <Divider />
          </>
        )}

        <OtherSection {...state} />
        <ChannelOverrides {...state} channels={channels} hasUnreadSettings={hasUnreadSettings} />
      </Stack>
    </Modal>
  );
};
