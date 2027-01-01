import type { APIUser } from 'discord-api-types/v10';
import { getSnowflakeTime } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CONNECTED_ACCOUNT_PLATFORMS, formatDate, Text } from 'discord-mana';
import type { MouseEventHandler, ReactNode } from 'react';
import { ChannelMenu } from '@/features/channel-list';
import { AUDIT_ACTIONS } from '@/features/server-settings/pages/audit-log/lib/auditActions';
import { findChannel, findUser, type AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import { getTargetName } from '@/features/server-settings/pages/audit-log/lib/getTargetName';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';
import { UserMenu } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { getChannelLabel } from '@/shared/lib/channels';
import { hasDiscriminator } from '@/shared/lib/names';
import { CopyIdMenu } from './CopyIdMenu';
import styles from './AuditTitle.module.css';

const UserName = ({ user, onContextMenu }: { user: APIUser; onContextMenu: MouseEventHandler<HTMLElement> }) => (
  <span className={styles.user} onContextMenu={onContextMenu}>
    <Text variant="body-md/normal">{user.username}</Text>

    {hasDiscriminator(user) && (
      <Text variant="body-xs/normal" className={styles.discriminator}>
        {`#${user.discriminator}`}
      </Text>
    )}
  </span>
);

const getSubtarget = ({ options }: AuditEntry, data: AuditData) => {
  if (options.event_exception_id) {
    return formatDate(new Date(getSnowflakeTime(options.event_exception_id)), 'LL');
  }

  if (options.type === '1') {
    const user = findUser(data, options.id);

    return user?.username ?? options.id;
  }

  return options.role_name;
};

/** Says who did what, and to whom. */
export const AuditTitle = ({ entry, data }: { entry: AuditEntry; data: AuditData }) => {
  const { action, target, targetId, userId, options } = entry;
  const info = AUDIT_ACTIONS[action];
  const title = info?.getTitle?.(entry) ?? info?.title;
  const user = userId ? findUser(data, userId) : undefined;
  const member = findUser(data, options.member_id);
  const channel = findChannel(options.channel_id);
  const targetUser = target === 'user' ? (member ?? findUser(data, targetId)) : undefined;
  const targetName = getTargetName(entry, data);
  const isAboutChannel = target === 'channel' || target === 'channelOverwrite';
  const service = options.integration_type;

  const userMenu = useContextMenu((props) => <UserMenu {...props} userId={userId ?? ''} guildId={data.guild.id} />);

  const channelMenu = useContextMenu((props) => {
    return channel ? <ChannelMenu {...props} channel={channel} guild={data.guild} /> : null;
  });

  const targetMenu = useContextMenu((props) => {
    if (targetUser) {
      return <UserMenu {...props} userId={targetUser.id} guildId={data.guild.id} />;
    }

    const targetChannel = findChannel(targetId);

    return targetChannel ? (
      <ChannelMenu {...props} channel={targetChannel} guild={data.guild} />
    ) : (
      <CopyIdMenu {...props} id={targetId ?? ''} />
    );
  });

  const hasTargetMenu = targetUser !== undefined || isAboutChannel;
  const openTargetMenu = hasTargetMenu ? targetMenu.openContextMenu : undefined;

  const renderUser = (key: string) => {
    if (user) {
      return <UserName key={key} user={user} onContextMenu={userMenu.openContextMenu} />;
    }

    return service
      ? (CONNECTED_ACCOUNT_PLATFORMS[service]?.name ?? intl.string(t.UNKNOWN_INTEGRATION))
      : intl.string(t.UNKNOWN_USER);
  };

  const values = {
    user: user?.username,
    target: targetName,
    channel: channel ? getChannelLabel(channel) : options.channel_id,
    member: member?.username,
    count: Number(options.members_removed ?? options.count ?? 0),
    uniqueCount: Number(options.unique_count ?? 0),
    subtarget: getSubtarget(entry, data),

    userHook: (_: ReactNode, key: string) => renderUser(key),

    targetHook: (text: ReactNode, key: string) =>
      targetUser && openTargetMenu ? (
        <UserName key={key} user={targetUser} onContextMenu={openTargetMenu} />
      ) : (
        <span key={key} onContextMenu={openTargetMenu}>
          {text}
        </span>
      ),

    memberHook: (_: ReactNode, key: string) =>
      member && openTargetMenu ? (
        <UserName key={key} user={member} onContextMenu={openTargetMenu} />
      ) : (
        <span key={key}>{intl.string(t.UNKNOWN_USER)}</span>
      ),

    channelHook: (text: ReactNode, key: string) => (
      <span key={key} onContextMenu={channel && channelMenu.openContextMenu}>
        {text}
      </span>
    ),
  };

  return (
    <div className={styles.title}>
      {title && intl.format(title, values)}
      {userMenu.contextMenu}
      {channelMenu.contextMenu}
      {targetMenu.contextMenu}
    </div>
  );
};
