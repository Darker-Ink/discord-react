const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? '' : 's'}`;

/** For screen readers, since the badge and the pill are only drawn. */
export const getGuildLabel = (
  name: string,
  { isUnread, mentionCount }: { isUnread: boolean; mentionCount: number },
) => {
  if (mentionCount > 0) {
    return `${count(mentionCount, 'mention')}, ${name}`;
  }

  return isUnread ? `Unread messages, ${name}` : name;
};

export const getFolderLabel = (name: string, mentionCount: number) => {
  return mentionCount > 0 ? `${name}, folder, ${count(mentionCount, 'unread mention')}` : `${name}, folder`;
};

export const getPrivateChannelLabel = (name: string, messageCount: number) => {
  return messageCount > 0 ? `${name}, ${count(messageCount, 'unread message')}` : name;
};
