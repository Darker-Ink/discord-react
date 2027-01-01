import { AutomodAlertAction } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { CheckmarkLargeIcon, FlagIcon, Tooltip, TrashIcon } from 'discord-mana';
import type { AlertActionRecord } from '@/features/messages/lib/readAutomodAlert';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { getDisplayName } from '@/shared/lib/names';
import { timeAgo } from '@/shared/lib/timeAgo';
import styles from './AlertRecord.module.css';

interface AlertRecordProps {
  record: AlertActionRecord;
  guildId: string | null;
}

const KINDS = {
  [AutomodAlertAction.SetCompleted]: {
    icon: CheckmarkLargeIcon,
    text: t.GUILD_AUTOMOD_ALERT_ACTION_ICON_TOOLTIP_SET_COMPLETED,
  },

  [AutomodAlertAction.DeleteMessage]: {
    icon: TrashIcon,
    text: t.GUILD_AUTOMOD_ALERT_ACTION_ICON_TOOLTIP_DELETE_MESSAGE,
  },

  [AutomodAlertAction.ReportIssues]: {
    icon: FlagIcon,
    text: t.GUILD_AUTOMOD_ALERT_ACTION_ICON_TOOLTIP_SUBMIT_FEEDBACK,
  },
};

/** The icon for something that a moderator did with an alert. */
export const AlertRecord = ({ record: { type, actorId, time }, guildId }: AlertRecordProps) => {
  const user = useUser(actorId);
  const member = useMember(guildId, actorId);
  const kind = KINDS[type as keyof typeof KINDS];

  if (!kind) {
    return null;
  }

  const icon = (
    <kind.icon
      size="xs"
      color="currentColor"
      className={clsx(styles.icon, type === AutomodAlertAction.SetCompleted && styles.completed)}
    />
  );

  if (!user) {
    return icon;
  }

  const text = intl.formatToPlainString(kind.text, {
    userName: member?.nick ?? getDisplayName(user),
    timestamp: timeAgo(time),
  });

  return (
    <Tooltip text={text}>
      <span>{icon}</span>
    </Tooltip>
  );
};
