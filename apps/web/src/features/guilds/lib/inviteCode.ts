/** The code at the end of an invite link, or the text itself when it's only a code. */
export const parseInvite = (text: string) => {
  const [address, query] = text.trim().split('?');
  const code = address.split('/').filter(Boolean).at(-1) ?? '';

  return { code, eventId: new URLSearchParams(query).get('event') ?? undefined };
};
