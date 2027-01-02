import { intl, t } from '@discord/i18n';
import { CircleErrorIcon, Text } from 'discord-mana';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import type { AutomodNotificationInfo } from '@/features/messages/lib/readAutomodNotification';
import { moderationModals } from '@/features/moderation';
import { openServerSettings } from '@/features/server-settings';
import { client } from '@/shared/lib/client';
import { timeAgo } from '@/shared/lib/timeAgo';
import { DotList } from '@/features/messages/components/AutomodAlert/DotList';
import { NotificationAction } from './NotificationAction';
import { NotificationCard } from './NotificationCard';

/** Too many people were mentioned, so AutoMod stops messages that mention more. */
export const MentionRaidNotification = ({ notification }: { notification: AutomodNotificationInfo }) => {
  const { guildId } = useMessageContext();
  const { startedAt } = notification;

  return (
    <NotificationCard
      icon={CircleErrorIcon}
      tone="critical"
      title={intl.string(t.GUILD_AUTOMOD_NOTIFICATION_MENTION_RAID_TITLE)}
      details={
        startedAt && (
          <Text variant="body-xs/medium" color="text-default">
            {timeAgo(startedAt)}
          </Text>
        )
      }
      description={intl.string(t.GUILD_AUTOMOD_NOTIFICATION_MENTION_RAID_DESCRIPTION)}
      actions={
        guildId && (
          <DotList>
            <NotificationAction
              text={intl.string(t.GUILD_AUTOMOD_MENTION_SPAM_NOTICE_REMOVE_RESTRICTION)}
              onClick={() =>
                void moderationModals.removeMentionRaidRestrictions.open({
                  onConfirm: () => client.incidents.endMentionRaid(guildId),
                })
              }
            />

            <NotificationAction
              text={intl.string(t.GUILD_AUTOMOD_MENTION_SPAM_NOTICE_CONFIGURE_SETTINGS)}
              onClick={() => openServerSettings(guildId, 'automod')}
            />
          </DotList>
        )
      }
    />
  );
};
