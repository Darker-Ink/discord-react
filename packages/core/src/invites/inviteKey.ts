/** Invite links can lead to an event, a channel or a message. */
export interface InviteTarget {
  code: string;
  eventId?: string;
  channelId?: string;
  messageId?: string;
}

/** Reads the part of an invite link after the last slash, like `abc?event=123`. */
export const parseInviteKey = (key: string): InviteTarget => {
  const [code, query] = key.split('?');
  const search = new URLSearchParams(query);
  const channelId = search.get('channel') ?? undefined;

  return {
    code,
    eventId: search.get('event') ?? undefined,
    channelId,
    messageId: channelId && (search.get('message') ?? undefined),
  };
};

export const createInviteKey = ({ code, eventId, channelId, messageId }: InviteTarget) => {
  const search = new URLSearchParams({
    ...(eventId && { event: eventId }),
    ...(channelId && { channel: channelId }),
    ...(channelId && messageId && { message: messageId }),
  });

  return search.size > 0 ? `${code}?${search}` : code;
};
