import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AutoModMessage, CircleErrorIcon, Text } from 'discord-mana';
import { useMemo } from 'react';
import { readAutomodNotification, type AutomodNotificationInfo } from '@/features/messages/lib/readAutomodNotification';
import { AlertsEnabledNotification } from './AlertsEnabledNotification';
import { MentionRaidNotification } from './MentionRaidNotification';
import { NotificationCard } from './NotificationCard';
import { RaidNotification } from './RaidNotification';

const renderCard = (message: Message, notification: AutomodNotificationInfo) => {
  switch (notification.kind) {
    case 'raid':
      return <RaidNotification message={message} notification={notification} />;

    case 'mention_raid':
      return <MentionRaidNotification notification={notification} />;

    case 'activity_alerts_enabled':
      return <AlertsEnabledNotification message={message} notification={notification} />;

    case 'interaction_blocked':
      return (
        <NotificationCard
          icon={CircleErrorIcon}
          title={intl.string(t.GUILD_AUTOMOD_NOTFICATION_APP_INTERACTION_BLOCKED_TITLE)}
          description={intl.string(t.GUILD_AUTOMOD_NOTFICATION_APP_INTERACTION_BLOCKED_DESCRIPTION)}
        />
      );

    default:
      return (
        <NotificationCard
          icon={CircleErrorIcon}
          title={intl.string(t.GUILD_AUTOMOD_NOTFICATION_UNSUPPORTED_TITLE)}
          description={intl.string(t.GUILD_AUTOMOD_NOTFICATION_UNSUPPORTED_DESCRIPTION)}
        />
      );
  }
};

/** What AutoMod tells the moderators about the whole server, like a raid. */
export const AutomodNotification = ({ message }: { message: Message }) => {
  const notification = useMemo(() => readAutomodNotification(message), [message]);

  return (
    <AutoModMessage
      message={message}
      action={
        notification.kind === 'raid' && (
          <Text tag="span" variant="body-md/normal" color="text-strong">
            {intl.string(t.GUILD_AUTOMOD_NOTFICATION_ALERT_TITLE)}
          </Text>
        )
      }
    >
      {renderCard(message, notification)}
    </AutoModMessage>
  );
};
