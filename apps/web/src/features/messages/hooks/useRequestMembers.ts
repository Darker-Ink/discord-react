import type { Message } from '@discord-react/core';
import { useEffect } from 'react';
import { client } from '@/shared/lib/client';

const getUserIds = ({ author, mentions, webhook_id: webhookId, referenced_message: replied }: Message): string[] => [
  ...(webhookId ? [] : [author.id]),
  ...mentions.map(({ id }) => id),
  ...(replied ? getUserIds(replied) : []),
];

/** Gets the nicknames and roles of everyone in the loaded messages. Ones that are known aren't asked for again. */
export const useRequestMembers = (guildId: string | null, messages: Message[]) => {
  useEffect(() => {
    if (guildId) {
      client.guilds.requestMembers(guildId, [...new Set(messages.flatMap(getUserIds))]);
    }
  }, [guildId, messages]);
};
