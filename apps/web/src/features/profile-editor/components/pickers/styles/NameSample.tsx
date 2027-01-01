import { intl, t } from '@discord/i18n';
import { Message, type APIMessage } from 'discord-mana';
import { useMemo } from 'react';
import type { ShownProfile } from '@/features/profile-form/lib/shownProfile';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';

interface NameSampleProps {
  shown: ShownProfile;
  guildId: string | null;
  className?: string;
}

/** A message of the user. Their name doesn't have the color of a role, to show how it is without one. */
export const NameSample = ({ shown: { user, member }, guildId, className }: NameSampleProps) => {
  const message = useMemo(
    () =>
      ({
        id: '0',
        channel_id: '1337',
        guild_id: guildId ?? undefined,
        type: 0,
        author: { ...user, primary_guild: null },
        member: member && { ...member, roles: [] },
        content: intl.string(t.DISPLAY_NAME_STYLES_MODAL_CHAT_PREVIEW),
        timestamp: new Date().toISOString(),
        edited_timestamp: null,
        attachments: [],
        embeds: [],
        mentions: [],
        mention_roles: [],
      }) as unknown as APIMessage,
    [user, member, guildId],
  );

  const resolvers = useRowResolvers(message as Parameters<typeof useRowResolvers>[0], guildId);

  return (
    <Message
      isGroupStart
      message={message}
      resolvers={resolvers}
      className={className}
      shouldDisableInteractiveComponents
    />
  );
};
