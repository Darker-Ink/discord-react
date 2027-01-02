import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatWarningIcon, CircleErrorIcon, ShieldIcon, Text } from 'discord-mana';
import { guildModals } from '@/features/guilds';
import { MODERATOR_PERMISSIONS } from '@/features/members/lib/membersPage';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import type { AutomodNotificationInfo } from '@/features/messages/lib/readAutomodNotification';
import { ModerationMenu } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { timeAgo } from '@/shared/lib/timeAgo';
import { DotList } from '@/features/messages/components/AutomodAlert/DotList';
import { NotificationAction } from './NotificationAction';
import { NotificationCard } from './NotificationCard';

const DATE_FORMAT = { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' } as const;

const getOutcomeText = (outcome: string | undefined) => {
  switch (outcome) {
    case undefined:
      return t.GUILD_AUTOMOD_NOTIFICATION_MARK_AS_RESOLVED;

    case 'LEGITIMATE_ACTIVITY':
      return t.GUILD_ANTIRAID_EMBED_RESOLVE_REASON_NO_ACTION;

    case 'DM_SPAM':
      return t.GUILD_ANTIRAID_EMBED_RESOLVE_REASON_DM_SPAM;

    case 'JOIN_RAID':
      return t.GUILD_ANTIRAID_EMBED_RESOLVE_REASON_JOIN_RAID;

    default:
      return t.GUILD_ANTIRAID_EMBED_RESOLVE_REASON_OTHER;
  }
};

interface RaidNotificationProps {
  message: Message;
  notification: AutomodNotificationInfo;
}

/** Many people joined at once, or sent members direct messages. */
export const RaidNotification = ({ message, notification }: RaidNotificationProps) => {
  const { guildId } = useMessageContext();
  const { canAny } = useGuildPermissions(guildId ?? '');
  const { isDmRaid, joinCount, dmCount, startedAt, outcome } = notification;

  const { openContextMenu, contextMenu } = useContextMenu(
    ({ onClose }) => guildId && <ModerationMenu user={message.author} guildId={guildId} onClose={onClose} />,
  );

  return (
    <>
      <NotificationCard
        icon={isDmRaid ? CircleErrorIcon : ChatWarningIcon}
        tone="critical"
        title={intl.string(
          isDmRaid ? t.GUILD_AUTOMOD_NOTIFICATION_DM_RAID_TITLE : t.GUILD_AUTOMOD_NOTIFICATION_RAID_TITLE,
        )}
        details={
          <DotList gap={4}>
            {joinCount !== null && (
              <Text variant="body-xs/medium" color="text-default">
                {intl.format(t.GUILD_AUTOMOD_NOTIFICATION_RAID_JOINS, { joinCount })}
              </Text>
            )}

            {dmCount !== null && (
              <Text variant="body-xs/medium" color="text-default">
                {intl.format(t.GUILD_AUTOMOD_NOTIFICATION_RAID_DMS, { dmsSent: dmCount })}
              </Text>
            )}

            {startedAt && (
              <Text variant="body-xs/medium" color="text-default">
                {timeAgo(startedAt)}
              </Text>
            )}
          </DotList>
        }
        description={
          startedAt &&
          intl.format(t.GUILD_AUTOMOD_NOTIFICATION_RAID_ACTION_DESCRIPTION, {
            dateTime: startedAt.toLocaleString(intl.currentLocale, DATE_FORMAT),
          })
        }
        actions={
          guildId &&
          canAny(...MODERATOR_PERMISSIONS) && (
            <DotList>
              <NotificationAction
                icon={<ShieldIcon size="xs" color="var(--brand-500)" />}
                text={intl.string(t.ACTIONS)}
                onClick={openContextMenu}
              />

              <NotificationAction
                text={intl.string(getOutcomeText(outcome))}
                onClick={() => void guildModals.resolveRaid.open({ guildId, messageId: message.id })}
              />
            </DotList>
          )
        }
      />

      {contextMenu}
    </>
  );
};
