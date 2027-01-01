/** The id that discord-mana gives the row of a message. */
const getPrefix = (channelId: string) => `chat-messages-${channelId}-`;

export const getMessageElement = (document: Document, channelId: string, messageId: string) => {
  return document.getElementById(getPrefix(channelId) + messageId);
};

/** Undefined for the lines between messages. */
export const getMessageId = (channelId: string, { id }: Element) => {
  const prefix = getPrefix(channelId);

  return id.startsWith(prefix) ? id.slice(prefix.length) : undefined;
};
