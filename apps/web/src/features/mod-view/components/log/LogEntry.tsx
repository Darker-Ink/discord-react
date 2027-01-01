import { getMemberDisplay, getSnowflakeTime, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, NameWithRole, Text, Tooltip, type APIProfileUser } from 'discord-mana';
import { getLogContext, getLogDetails, getLogTitle } from '@/features/mod-view/lib/logTexts';
import { AuditChanges } from '@/features/server-settings/pages/audit-log/components/AuditChanges';
import { findUser, type AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import { hasChanges } from '@/features/server-settings/pages/audit-log/lib/getChanges';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';
import { openFullProfile } from '@/features/user-profile';
import { useMember } from '@/shared/hooks/useEntities';
import styles from './LogEntry.module.css';

const DATE_FORMAT = { month: 'numeric', day: 'numeric', year: 'numeric' } as const;

/** Who did it. A click opens their profile. */
const Moderator = ({ user, data: { guild } }: { user: User; data: AuditData }) => {
  const member = useMember(guild.id, user.id);
  const { name, colorString, colorStrings } = getMemberDisplay(guild, user, member);

  return (
    <Tooltip asContainer text={intl.string(t.GUILD_MEMBER_MOD_VIEW_AUDIT_LOG_SOURCE_USER)}>
      <Clickable
        tag="span"
        className={styles.moderator}
        onClick={() => openFullProfile(user as APIProfileUser, guild.id)}
      >
        <Text tag="span" variant="body-sm/medium">
          @<NameWithRole name={name} colorString={colorString} colorStrings={colorStrings} />
        </Text>
      </Clickable>
    </Tooltip>
  );
};

export const LogEntry = ({ entry, data }: { entry: AuditEntry; data: AuditData }) => {
  const title = getLogTitle(entry);
  const context = getLogContext(entry);
  const details = getLogDetails(entry);
  const moderator = entry.userId ? findUser(data, entry.userId) : undefined;

  return (
    <div className={styles.entry}>
      <div className={styles.header}>
        <div className={styles.title}>
          {title && (
            <Text variant="body-sm/semibold" color="text-strong">
              {title}
            </Text>
          )}

          {context && <Text variant="body-sm/normal" color="text-default">{`(${context})`}</Text>}
        </div>

        <Text variant="body-sm/medium" color="text-strong">
          {new Date(getSnowflakeTime(entry.id)).toLocaleDateString(intl.currentLocale, DATE_FORMAT)}
        </Text>
      </div>

      {details && (
        <div>
          {moderator && <Moderator user={moderator as User} data={data} />}

          <Text tag="span" variant="body-sm/normal" color="text-muted">
            {details}
          </Text>
        </div>
      )}

      {!details && hasChanges(entry) && (
        <Text tag="div" variant="body-sm/normal" color="text-muted" className={styles.changes}>
          <AuditChanges entry={entry} data={data} />
        </Text>
      )}
    </div>
  );
};
