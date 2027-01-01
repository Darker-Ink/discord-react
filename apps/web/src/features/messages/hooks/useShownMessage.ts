import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIMessage } from 'discord-mana';
import { useMemo } from 'react';
import { useMessageThread } from '@/features/messages/hooks/useMessageThread';
import { getHiddenReason } from '@/features/messages/lib/getHiddenReason';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useMember } from '@/shared/hooks/useEntities';

const HIDDEN_REPLY = { attachments: [], embeds: [], components: [], sticker_items: [], poll: undefined };

/** The message as discord-mana draws it, with what the client knows by now about its author. */
export const useShownMessage = (message: Message, guildId: string | null): APIMessage => {
  const { author, referenced_message: replied } = message;
  const member = useMember(guildId, message.webhook_id ? null : author.id);
  const hiddenReason = useClientStore('relationships', (state) => (replied ? getHiddenReason(state, replied) : null));

  const thread = useMessageThread(message);

  return useMemo(() => {
    const shown = { ...message, guild_id: guildId ?? undefined, member: member ?? message.member, thread };

    if (replied && hiddenReason) {
      const reason = hiddenReason === 'blocked' ? t.REPLY_QUOTE_MESSAGE_BLOCKED : t.REPLY_QUOTE_MESSAGE_IGNORED;

      shown.referenced_message = { ...replied, ...HIDDEN_REPLY, content: intl.string(reason) };
    }

    // Both have Discord's types, only not the same version of them.
    return shown as APIMessage;
  }, [message, guildId, member, replied, hiddenReason, thread]);
};
