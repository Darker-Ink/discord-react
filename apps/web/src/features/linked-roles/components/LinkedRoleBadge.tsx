import { isThread, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { int2hex, LinkedRoleIcon, Popout, Text, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import { getChannelLinkedRole } from '@/features/linked-roles/lib/getChannelLinkedRole';
import { getKnownRequirements, loadRequirements } from '@/features/linked-roles/lib/knownRequirements';
import { useChannel, useGuild, useMember } from '@/shared/hooks/useEntities';
import { LinkedRolePopout } from './LinkedRolePopout';
import styles from './LinkedRoleBadge.module.css';

interface LinkedRoleBadgeProps {
  user: User;
  channelId: string;
}

/** After the name of someone who needed a linked role to write in this channel. It says how they got it. */
export const LinkedRoleBadge = ({ user, channelId }: LinkedRoleBadgeProps) => {
  const badgeRef = useRef<HTMLDivElement>(null);
  const channel = useChannel(channelId);
  const guild = useGuild(channel?.guild_id);
  const member = useMember(channel?.guild_id, user.id);
  const parent = useChannel(channel && isThread(channel) ? channel.parent_id : null);
  const role = guild && member && channel && getChannelLinkedRole(guild, parent ?? channel, member);

  if (!role) {
    return null;
  }

  return (
    <Popout
      targetElementRef={badgeRef}
      position="right"
      align="top"
      nudgeAlignIntoViewport
      preload={() => loadRequirements(guild.id, role.id)}
      renderPopout={({ closePopout }) => (
        <LinkedRolePopout
          guild={guild}
          role={role}
          user={user}
          requirements={getKnownRequirements(role.id) ?? []}
          onClose={closePopout}
        />
      )}
    >
      {(popoutProps) => (
        <Tooltip text={intl.string(t.CONNECTIONS_ROLE_POPOUT_CLICK_TO_VIEW)}>
          <div ref={badgeRef} className={styles.badge} {...popoutProps}>
            <LinkedRoleIcon className={styles.icon} size={16} color={role.color ? int2hex(role.color) : undefined} />

            <Text variant="body-xs/semibold" color="text-strong" className={styles.name}>
              {role.name}
            </Text>
          </div>
        </Tooltip>
      )}
    </Popout>
  );
};
