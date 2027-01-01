import type { Message } from '@discord-react/core';
import { useEffect } from 'react';
import { client } from '@/shared/lib/client';

/** Gets the nicknames and roles of everyone in messages that aren't a channel's own, like pins. */
export const useRequestMembers = (guildId: string | null, messages: Message[]) => {
  useEffect(() => {
    if (guildId) {
      client.members.requestForMessages(guildId, messages);
    }
  }, [guildId, messages]);
};
