import { useState } from 'react';
import { showToast } from 'discord-mana';
import { sendInvite, sendInviteToUser } from '@/features/invites/lib/actions';
import { getSuggestionId, type InviteSuggestion } from '@/features/invites/lib/suggestions';

/** Sends the link to people and groups, and remembers who got it while the modal is open. */
export const useSentInvites = (url: string) => {
  const [sentIds, setSentIds] = useState<ReadonlySet<string>>(new Set());

  const send = async (suggestion: InviteSuggestion) => {
    const id = getSuggestionId(suggestion);

    try {
      await (suggestion.type === 'user' ? sendInviteToUser(id, url) : sendInvite(id, url));
      setSentIds((current) => new Set([...current, id]));
    } catch {
      showToast({ text: "The invite couldn't be sent.", variant: 'critical' });
    }
  };

  return { sentIds, send };
};
