import type { Channel, Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, DEFAULT_ROLE_COLOR_STRING, getRoleColorString, LinkedRoleIcon, Text } from 'discord-mana';
import type { CSSProperties } from 'react';
import { MEMBERS_PERMISSIONS } from '@/features/members/lib/membersPage';
import { useChannelAudience } from '@/features/messages/hooks/useChannelAudience';
import { openServerSettings } from '@/features/server-settings';
import { AvatarPile } from '@/shared/components/AvatarPile';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { getDisplayName } from '@/shared/lib/names';
import styles from './ChannelAudience.module.css';

const AVATAR_SIZE = 24;
const MAX_AVATARS = 5;

interface ChannelAudienceProps {
  channel: Channel;
  guild: Guild;
}

/** Who can see a private channel, at its start. */
export const ChannelAudience = ({ channel, guild }: ChannelAudienceProps) => {
  const { roles, members } = useChannelAudience(channel, guild);
  const canOpenMembers = useGuildPermissions(guild.id).canAny(...MEMBERS_PERMISSIONS);
  const isAlone = members.length === 1 && roles.length === 0;

  const pills = roles.map((role) => {
    const style = { '--role-color': getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING } as CSSProperties;

    const content = (
      <>
        {role.tags?.guild_connections === null ? (
          <LinkedRoleIcon size={12} color="var(--role-color)" />
        ) : (
          <span className={styles.dot} />
        )}

        {role.name}
      </>
    );

    return canOpenMembers ? (
      <Clickable
        key={role.id}
        className={clsx(styles.role, styles.clickable)}
        style={style}
        onClick={() => openServerSettings(guild.id, 'members')}
      >
        {content}
      </Clickable>
    ) : (
      <div key={role.id} className={styles.role} style={style}>
        {content}
      </div>
    );
  });

  return (
    <div className={styles.audience}>
      <div className={styles.members}>
        <AvatarPile userIds={members.slice(0, MAX_AVATARS).map(({ id }) => id)} size={AVATAR_SIZE} />

        {isAlone && (
          <>
            <Text variant="body-md/normal" className={styles.onlyName}>
              {getDisplayName(members[0])}
            </Text>

            <Text variant="body-md/normal" color="text-muted">
              {intl.string(t.ROLE_REQUIRED_SINGLE_USER_MESSAGE)}
            </Text>
          </>
        )}
      </div>

      {pills}
    </div>
  );
};
