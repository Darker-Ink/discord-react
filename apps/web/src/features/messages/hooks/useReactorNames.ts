import { getReactorsKey, isBlockedOrIgnored, type Message } from '@discord/core';
import { ReactionType, type MessageReaction } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';

/** As many as Discord's texts have room for. */
const SHOWN_NAMES = 3;

/** Who reacted first, without people the user doesn't want to see. Asks for them the first time. */
export const useReactorNames = (message: Message, { emoji, type }: MessageReaction, guildId: string | null) => {
  const key = getReactorsKey(message.id, emoji, type);
  const ids = useClientStore('reactors', ({ reactors }) => reactors[key] ?? []);
  const relationships = useClientStore('relationships', (state) => state);

  const shown = ids.filter((id) => !isBlockedOrIgnored(relationships, id)).slice(0, SHOWN_NAMES);
  const users = useClientStore('users', (state) => shown.map((id) => state.users[id]));
  const members = useClientStore('members', (state) => shown.map((id) => state.members[guildId ?? '']?.[id]));

  useEffect(() => {
    void client.messages.loadReactors(message, emoji, type === ReactionType.BURST);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the key has everything that matters in it.
  }, [key]);

  return users.flatMap((user, index) => (user ? [getDisplayName(user, members[index])] : []));
};
