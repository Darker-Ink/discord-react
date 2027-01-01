import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getDefaultRoleIconURL, Message, type APIMessage, type MessageResolvers } from 'discord-mana';
import { useMemo } from 'react';
import darkIcon from '@/features/server-settings/assets/role-icon-sample-dark.svg';
import lightIcon from '@/features/server-settings/assets/role-icon-sample-light.svg';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';
import { getArtworkURL } from '@/shared/lib/cdn';

const AVATAR = getArtworkURL('2532e8cd0600ccfbc61ff81c21959bde90a6645d0e71644a92f6cde5bfc48439', 'png');

/** Stands for the icon of a role without one. */
const NO_ICON = 'sample';

interface RoleSampleProps {
  guild: Guild;
  role: Role;
  isLight?: boolean;

  /** Shows the gradient also where the server can't have one. */
  hasGradient?: boolean;
}

/** A message of someone with the role. */
export const RoleSample = ({ guild, role, isLight, hasGradient }: RoleSampleProps) => {
  const message = useMemo(
    () =>
      ({
        id: '31337',
        channel_id: '1337',
        guild_id: guild.id,
        type: 0,
        author: { id: '313337', username: intl.string(t.WUMPUS), discriminator: '0', avatar: null },
        member: { roles: [role.id] },
        content: intl.string(t.ROLE_SAMPLE_MESSAGE),
        timestamp: new Date().toISOString(),
        edited_timestamp: null,
        attachments: [],
        embeds: [],
        mentions: [],
        mention_roles: [],
      }) as unknown as APIMessage,
    [guild.id, role.id],
  );

  const base = useRowResolvers(message as Parameters<typeof useRowResolvers>[0], null);

  const resolvers = useMemo<MessageResolvers>(() => {
    const shown = { ...role, icon: role.icon ?? (role.unicode_emoji ? null : NO_ICON) };
    const features = ['ROLE_ICONS', ...(hasGradient ? ['ENHANCED_ROLE_COLORS'] : []), ...guild.features];

    return {
      ...base,
      resolveRole: () => shown,
      resolveGuild: () => ({ id: guild.id, name: guild.name, features, roles: [shown] }),
      getAvatarURL: () => AVATAR,

      getRoleIconURL: (icon, size) => {
        return icon.icon === NO_ICON ? (isLight ? lightIcon : darkIcon) : getDefaultRoleIconURL(icon, size);
      },
    };
  }, [base, role, guild, isLight, hasGradient]);

  return <Message message={message} resolvers={resolvers} shouldDisableInteractiveComponents />;
};
