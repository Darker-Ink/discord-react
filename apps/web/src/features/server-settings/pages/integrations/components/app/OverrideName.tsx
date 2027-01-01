import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandPermissionType } from 'discord-api-types/v10';
import { Avatar, LockIcon, RoleIcon, RoleShieldIcon, Text, TextIcon, Tooltip, useRoleIcon } from 'discord-mana';
import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { CopyIdMenu } from '@/features/server-settings/components/CopyIdMenu';
import { getAllChannelsId } from '@/features/server-settings/pages/integrations/lib/overrides';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useChannel, useMember, useUser } from '@/shared/hooks/useEntities';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getUserTag } from '@/shared/lib/names';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import styles from './OverrideName.module.css';

interface NameProps {
  guild: Guild;
  id: string;

  /** Shows a lock that says why it can't be changed. */
  lockReason?: string;
}

interface FrameProps {
  /** For the menu to copy it. */
  id?: string;

  picture: ReactNode;
  name: string;
  detail?: string;
  lockReason?: string;
}

const Frame = ({ id, picture, name, detail, lockReason }: FrameProps) => {
  const isDeveloper = useDeveloperMode();

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <CopyIdMenu label={intl.string(t.COPY_ID_COMMAND)} id={id ?? ''} onClose={onClose} />
  ));

  return (
    <>
      <div className={styles.name} onContextMenu={id && isDeveloper ? openContextMenu : undefined}>
        {picture}

        <Text variant="body-md/normal" color="text-strong" className={styles.text}>
          {name}
        </Text>

        {detail && (
          <Text variant="body-sm/normal" className={styles.detail}>
            {detail}
          </Text>
        )}

        {lockReason && (
          <Tooltip text={lockReason}>
            <div className={styles.lock}>
              <LockIcon size="xs" color="currentColor" />
            </div>
          </Tooltip>
        )}
      </div>

      {contextMenu}
    </>
  );
};

const ChannelName = ({ guild, id, lockReason }: NameProps) => {
  const channel = useChannel(id);
  const category = useChannel(channel?.parent_id);
  const iconProps = { size: 'custom', width: 20, height: 20, className: clsx(styles.picture, styles.channel) } as const;

  if (id === getAllChannelsId(guild.id)) {
    return (
      <Frame
        picture={<TextIcon {...iconProps} color="currentColor" />}
        name={intl.string(t.INTEGRATIONS_APPLICATION_ALL_CHANNELS)}
        lockReason={lockReason}
      />
    );
  }

  return (
    channel && (
      <Frame
        id={id}
        picture={<ChannelIcon {...iconProps} channel={channel} rulesChannelId={guild.rules_channel_id} />}
        name={channel.name ?? ''}
        detail={category ? `(${category.name})` : undefined}
        lockReason={lockReason}
      />
    )
  );
};

const RoleName = ({ guild, id, lockReason }: NameProps) => {
  const role = guild.roles[id]!;
  const icon = useRoleIcon({ role, guild, size: 24 });

  return (
    <Frame
      id={id}
      picture={
        icon ? (
          <RoleIcon {...icon} className={styles.picture} />
        ) : (
          <RoleShieldIcon role={role} size={23} className={styles.picture} />
        )
      }
      name={role.name}
      lockReason={lockReason}
    />
  );
};

const MemberName = ({ guild, id, lockReason }: NameProps) => {
  const user = useUser(id);
  const member = useMember(guild.id, id);
  const hidesTag = useStreamerMode('hidesPersonalInfo');

  return (
    user && (
      <Frame
        id={id}
        picture={
          <Avatar
            size="SIZE_24"
            src={getAvatarURL(user, guild.id, { size: 24 })}
            aria-label={user.username}
            className={styles.picture}
          />
        }
        name={member?.nick ?? user.username}
        detail={hidesTag ? undefined : getUserTag(user)}
        lockReason={lockReason}
      />
    )
  );
};

const NAMES = {
  [ApplicationCommandPermissionType.Role]: RoleName,
  [ApplicationCommandPermissionType.User]: MemberName,
  [ApplicationCommandPermissionType.Channel]: ChannelName,
};

/** What an override is for, with its picture. */
export const OverrideName = ({ type, ...props }: NameProps & { type: ApplicationCommandPermissionType }) => {
  const Name = NAMES[type];

  return <Name {...props} />;
};
