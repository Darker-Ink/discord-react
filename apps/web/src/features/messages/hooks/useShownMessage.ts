import { MessageType, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIMessage } from 'discord-mana';
import { useMemo } from 'react';
import { useMessageThread } from '@/features/messages/hooks/useMessageThread';
import { getHiddenReason } from '@/features/messages/lib/getHiddenReason';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel, useMember } from '@/shared/hooks/useEntities';
import { getSystemText } from '@/features/notifications';

/** The message as discord-mana draws it, with what the client knows by now about its author. */
export const useShownMessage = (message: Message, guildId: string | null): APIMessage => {
  const { author, referenced_message: replied } = message;
  const member = useMember(guildId, message.webhook_id ? null : author.id);
  const repliedMember = useMember(guildId, replied?.author.id);
  const hiddenReason = useClientStore('relationships', (state) => (replied ? getHiddenReason(state, replied) : null));

  const channel = useChannel(message.channel_id);
  const thread = useMessageThread(message);

  return useMemo(() => {
    const shown = { ...message, guild_id: guildId ?? undefined, member: member ?? message.member, thread };

    if (replied && hiddenReason) {
      const reason = hiddenReason === 'blocked' ? t.REPLY_QUOTE_MESSAGE_BLOCKED : t.REPLY_QUOTE_MESSAGE_IGNORED;

      shown.referenced_message = {
        ...replied,
        hidden_reply: { text: intl.string(reason), hasAvatar: hiddenReason !== 'blocked' },
      } as Message;
    } else if (replied?.type === MessageType.UserJoin && channel) {
      const name = repliedMember?.nick ?? replied.author.global_name;
      const named = { ...replied, author: { ...replied.author, global_name: name } };

      shown.referenced_message = { ...replied, content: getSystemText(named, channel) ?? '' };
    }

    // Both have Discord's types, only not the same version of them.
    return shown as APIMessage;
  }, [message, guildId, member, replied, repliedMember, hiddenReason, channel, thread]);
};
