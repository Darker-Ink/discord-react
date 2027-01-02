import type { Message } from '@discord/core';
import { messages } from '@discord/settings';
import type { APIMessage, MessageResolvers } from 'discord-mana';
import { useMemo } from 'react';
import { renderGifts } from '@/features/gifts';
import { renderBlockedMediaButton, useSensitiveMedia } from '@/features/sensitive-media';
import { createRowResolvers } from '@/shared/lib/createRowResolvers';
import { getMentionedIds } from '@/shared/lib/getMentionedIds';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useForwardOrigin } from '@/shared/hooks/useForwardOrigin';
import { useGuild } from '@/shared/hooks/useEntities';
import { useMessageInvites } from '@/shared/hooks/useMessageInvites';
import { useVisibleUserParts } from '@/shared/hooks/useVisibleUser';

/** Looks up people, roles and channels. It's only a new object when something in this message looks different. */
export const useRowResolvers = (message: Message, guildId: string | null, canSend = false): MessageResolvers => {
  const ids = useMemo(() => getMentionedIds(message), [message]);
  const parts = useVisibleUserParts();
  const canWave = messages.use('waveButtons') && canSend;
  const roles = useGuild(guildId)?.roles;
  const users = useClientStore('users', (state) => ids.users.map((id) => state.users[id]));
  const members = useClientStore('members', (state) => ids.users.map((id) => state.members[guildId ?? '']?.[id]));
  const channelNames = useClientStore('channels', ({ channels }) => ids.channels.map((id) => channels[id]?.name));

  const origin = useForwardOrigin(message);
  const sensitiveMedia = useSensitiveMedia(message);
  const inviteResolvers = useMessageInvites(message);
  const latest = useClientStore('messagePreviews', (state) => state.latest[message.id]);

  return useMemo(
    () => ({
      ...createRowResolvers(guildId, parts, canWave),
      ...inviteResolvers,
      ...sensitiveMedia,
      renderGifts: () => renderGifts(message),
      renderAction: () => renderBlockedMediaButton(message),
      getThreadMostRecentMessage: () => latest as APIMessage | null | undefined,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the others are only reasons to look everything up again.
    [
      message,
      guildId,
      parts,
      canWave,
      roles,
      users,
      members,
      channelNames,
      inviteResolvers,
      sensitiveMedia,
      latest,
      origin,
    ],
  );
};
