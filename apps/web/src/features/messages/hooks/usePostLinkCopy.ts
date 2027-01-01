import type { Channel } from '@discord/core';
import { useEffect, useState } from 'react';
import { copy } from '@/features/messages/lib/messageActions';
import { getChannelLink } from '@/shared/lib/routes';

/** In milliseconds. */
const COPIED_DURATION = 2000;

/** Copies the link of a post, and says for a moment that it did. */
export const usePostLinkCopy = ({ id, guild_id: guildId }: Channel) => {
  const [copies, setCopies] = useState(0);
  const [isCopied, setCopied] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setCopied(false), COPIED_DURATION);

    return () => clearTimeout(timeout);
  }, [copies]);

  const copyLink = () => {
    copy(getChannelLink(guildId, id));
    setCopies((count) => count + 1);
    setCopied(true);
  };

  return { isCopied, copyLink };
};
