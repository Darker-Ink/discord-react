import type { Channel, Role } from '@discord/core';
import { clsx } from 'clsx';
import {
  DEFAULT_ROLE_COLOR_STRING,
  getRoleColorString,
  getRoleColorStrings,
  RoleDot,
  RoleIcon,
  Text,
  useRoleIcon,
} from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import styles from './ExemptionLabel.module.css';

interface LabelProps {
  className?: string;
}

export const RoleLabel = ({ role, className }: LabelProps & { role: Role }) => {
  const icon = useRoleIcon({ role, guild: useOpenGuild(), size: 16 });

  return (
    <div className={clsx(styles.label, styles.role, className)}>
      <RoleDot
        color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING}
        colors={getRoleColorStrings(role)}
        background={false}
        tooltip={false}
      />

      {icon ? <RoleIcon {...icon} className={styles.icon} enableTooltip={false} /> : !role.name.includes('@') && '@'}
      <Text variant="body-sm/medium">{role.name}</Text>
    </div>
  );
};

export const ChannelLabel = ({ channel, className }: LabelProps & { channel: Channel }) => (
  <div className={clsx(styles.label, className)}>
    <ChannelIcon channel={channel} className={styles.channelIcon} size="xs" />
    <Text variant="body-sm/medium">{channel.name}</Text>
  </div>
);
