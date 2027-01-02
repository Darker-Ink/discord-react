import type { RaidAlertSettings } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import { Divider, Modal, type ModalRenderProps } from 'discord-mana';
import { useNotificationSettings } from '@/features/guilds/hooks/useNotificationSettings';
import type { GuildNotificationSettings } from '@/features/guilds/lib/notificationSettings';
import type { ChannelSummary } from '@/shared/lib/channels';
import { ChannelOverrides } from './ChannelOverrides';
import { LevelSection } from './LevelSection';
import { MuteSection } from './MuteSection';
import styles from './NotificationSettingsModal.module.css';
import { OtherSection } from './OtherSection';
import { RaidAlertSection } from './RaidAlertSection';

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
      title={intl.string(t.NOTIFICATION_SETTINGS)}
      actions={[{ text: intl.string(t.DONE), onClick: modalProps.onClose }]}
    >
      <div className={styles.section}>
        <MuteSection {...state} guildName={guild.name} />
      </div>

      <div className={styles.section}>
        <LevelSection {...state} memberCount={memberCount} hasUnreadSettings={hasUnreadSettings} />
      </div>

      <Divider className={styles.divider} />

      {raidAlerts && (
        <>
          <div className={styles.section}>
            <RaidAlertSection settings={raidAlerts} onChange={onRaidAlertsChange} />
          </div>

          <Divider className={styles.divider} />
        </>
      )}

      <div className={styles.section}>
        <OtherSection {...state} />
      </div>

      <ChannelOverrides {...state} channels={channels} hasUnreadSettings={hasUnreadSettings} />
    </Modal>
  );
};
