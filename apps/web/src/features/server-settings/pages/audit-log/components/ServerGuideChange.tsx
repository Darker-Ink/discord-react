import { intl, t } from '@discord/i18n';
import { findUser, type AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import type { AuditChange, AuditEntry, AuditMessage } from '@/features/server-settings/pages/audit-log/lib/types';
import { ChangeMark } from './ChangeMark';

interface ServerGuideChangeProps {
  entry: AuditEntry;
  change: AuditChange;
  data: AuditData;
}

interface WelcomeMessage {
  author_ids?: string[];
  message?: string;
}

interface GuideItem {
  channel_id: string;
  title: string;
}

const WelcomeMessageChange = ({ entry, change, data }: ServerGuideChangeProps) => {
  const before = change.oldValue as WelcomeMessage | null | undefined;
  const after = change.newValue as WelcomeMessage | null | undefined;
  const none = intl.string(t.NONE);
  const [oldAuthor, newAuthor] = [before?.author_ids?.[0], after?.author_ids?.[0]];

  return (
    <ul>
      {oldAuthor !== newAuthor && (
        <ChangeMark entry={entry}>
          {intl.format(t.GUILD_SETTINGS_AUDIT_LOG_HOME_SETTINGS_AUTHOR_CHANGE, {
            oldUser: findUser(data, oldAuthor)?.username ?? none,
            newUser: findUser(data, newAuthor)?.username ?? none,
          })}
        </ChangeMark>
      )}

      {before?.message !== after?.message && (
        <ChangeMark entry={entry}>
          {intl.format(t.GUILD_SETTINGS_AUDIT_LOG_HOME_SETTINGS_MESSAGE_CHANGE, {
            oldMessage: before?.message ?? none,
            newMessage: after?.message ?? none,
          })}
        </ChangeMark>
      )}
    </ul>
  );
};

interface GuideItemsProps extends ServerGuideChangeProps {
  added: AuditMessage;
  removed: AuditMessage;
}

const GuideItems = ({ entry, change, added, removed }: GuideItemsProps) => {
  const before = (change.oldValue as GuideItem[] | null | undefined) ?? [];
  const after = (change.newValue as GuideItem[] | null | undefined) ?? [];
  const isIn = (items: GuideItem[], { channel_id: id }: GuideItem) => items.some((item) => item.channel_id === id);

  return (
    <ul>
      {after
        .filter((item) => !isIn(before, item))
        .map(({ channel_id: id, title }) => (
          <ChangeMark key={id} entry={entry} kind="create">
            {intl.format(added, { name: title })}
          </ChangeMark>
        ))}

      {before
        .filter((item) => !isIn(after, item))
        .map(({ channel_id: id, title }) => (
          <ChangeMark key={id} entry={entry} kind="delete">
            {intl.format(removed, { name: title })}
          </ChangeMark>
        ))}
    </ul>
  );
};

/** What was changed of the server guide. */
export const ServerGuideChange = (props: ServerGuideChangeProps) => {
  switch (props.change.key) {
    case 'welcome_message':
      return <WelcomeMessageChange {...props} />;

    case 'new_member_actions':
      return (
        <GuideItems
          {...props}
          added={t.GUILD_SETTINGS_AUDIT_LOG_HOME_SETTINGS_NEW_MEMBER_ACTION_ADDED}
          removed={t.GUILD_SETTINGS_AUDIT_LOG_HOME_SETTINGS_NEW_MEMBER_ACTION_REMOVED}
        />
      );

    case 'resource_channels':
      return (
        <GuideItems
          {...props}
          added={t.GUILD_SETTINGS_AUDIT_LOG_HOME_SETTINGS_RESOURCE_CHANNEL_ADDED}
          removed={t.GUILD_SETTINGS_AUDIT_LOG_HOME_SETTINGS_RESOURCE_CHANNEL_REMOVED}
        />
      );

    default:
      return null;
  }
};
