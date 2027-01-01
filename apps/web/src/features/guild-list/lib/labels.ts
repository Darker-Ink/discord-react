import { intl, t } from '@discord-react/intl';

/** For screen readers, since the badge and the pill are only drawn. */
export const getGuildLabel = (
  name: string,
  { isUnread, mentionCount }: { isUnread: boolean; mentionCount: number },
) => {
  if (mentionCount > 0) {
    return intl.formatToPlainString(t.GUILD_TOOLTIP_A11Y_LABEL, { guildName: name, mentions: mentionCount });
  }

  return isUnread ? intl.formatToPlainString(t.GUILD_TOOLTIP_A11Y_LABEL_UNREADS, { guildName: name }) : name;
};

export const getFolderLabel = (name: string, mentionCount: number) => {
  return intl.formatToPlainString(t.GUILD_FOLDER_TOOLTIP_A11Y_LABEL, { folderName: name, mentions: mentionCount });
};

export const getPrivateChannelLabel = (name: string, messageCount: number) => {
  return intl.formatToPlainString(t.DM_TOOLTIP_A11Y_LABEL, { name, mentions: messageCount });
};
