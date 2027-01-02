import { getMemberDisplay, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, SettingsInfoIcon, Text } from 'discord-mana';
import { useRef } from 'react';
import { DotList } from '@/features/messages/components/AutomodAlert/DotList';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import type { AutomodNotificationInfo } from '@/features/messages/lib/readAutomodNotification';
import { ProfilePopoutContainer } from '@/features/user-profile';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useGuild, useMember, useUser } from '@/shared/hooks/useEntities';
import { timeAgo } from '@/shared/lib/timeAgo';
import styles from './AlertsEnabledNotification.module.css';
import { NotificationCard } from './NotificationCard';

interface AlertsEnabledNotificationProps {
  message: Message;
  notification: AutomodNotificationInfo;
}

const Actor = ({ userId, guildId }: { userId: string; guildId: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const user = useUser(userId);
  const member = useMember(guildId, userId);
  const guild = useGuild(guildId);

  if (!user || !member || !guild) {
    return null;
  }

  return (
    <div className={styles.actor}>
      <Text variant="body-xs/medium" color="text-default">
        {intl.string(t.GUILD_AUTOMOD_NOTIFICATION_ACTIVITY_ALERTS_ENABLED_BY_PREFIX)}
      </Text>

      <ProfilePopoutContainer user={user} guildId={guildId} targetElementRef={ref}>
        {(props) => (
          <Clickable {...props} innerRef={ref} className={styles.user}>
            <UserAvatar user={user} size="SIZE_16" />

            <Text
              variant="body-xs/medium"
              color="none"
              style={{ color: getMemberDisplay(guild, user, member).colorString ?? 'var(--text-default)' }}
            >
              {` @${user.username}`}
            </Text>
          </Clickable>
        )}
      </ProfilePopoutContainer>
    </div>
  );
};

/** The first message after someone turned the alerts about raids on. */
export const AlertsEnabledNotification = ({ message, notification }: AlertsEnabledNotificationProps) => {
  const { guildId } = useMessageContext();
  const { actorId } = notification;

  return (
    <NotificationCard
      icon={SettingsInfoIcon}
      tone="positive"
      title={intl.string(t.GUILD_AUTOMOD_NOTIFICATION_ACTIVITY_ALERTS_ENABLED_TITLE)}
      details={
        <DotList gap={4}>
          {guildId && actorId && <Actor userId={actorId} guildId={guildId} />}

          <Text variant="body-xs/medium" color="text-default">
            {timeAgo(message.timestamp)}
          </Text>
        </DotList>
      }
      description={intl.string(t.GUILD_AUTOMOD_NOTIFICATION_ACTIVITY_ALERTS_ENABLED_DESCRIPTION)}
    />
  );
};
