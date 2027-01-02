import { intl, t, type PlainMessage } from '@discord/i18n';
import type { CallBadgeKind } from './callBadge';

const ACTIVITIES: Record<CallBadgeKind, PlainMessage> = {
  event: t.GUILD_TOOLTIP_A11Y_ACTIVITY_EVENT,
  stage: t.GUILD_TOOLTIP_A11Y_ACTIVITY_STAGE,
  stream: t.GUILD_TOOLTIP_A11Y_ACTIVITY_SCREENSHARE,
  video: t.GUILD_TOOLTIP_A11Y_ACTIVITY_VIDEO,
  voice: t.GUILD_TOOLTIP_A11Y_ACTIVITY_VOICE,
};

const getUnreadLabel = (name: string, { isUnread, mentionCount }: { isUnread: boolean; mentionCount: number }) => {
  if (mentionCount > 0) {
    return intl.formatToPlainString(t.GUILD_TOOLTIP_A11Y_LABEL, { guildName: name, mentions: mentionCount });
  }

  return isUnread ? intl.formatToPlainString(t.GUILD_TOOLTIP_A11Y_LABEL_UNREADS, { guildName: name }) : name;
};

/** For screen readers, since the badges and the pill are only drawn. */
export const getGuildLabel = (
  name: string,
  unread: { isUnread: boolean; mentionCount: number },
  activities: CallBadgeKind[] = [],
) => {
  const label = getUnreadLabel(name, unread);

  return activities.length > 0
    ? `${label}, ${activities.map((kind) => intl.string(ACTIVITIES[kind])).join(' ')}`
    : label;
};

export const getFolderLabel = (name: string, mentionCount: number) => {
  return intl.formatToPlainString(t.GUILD_FOLDER_TOOLTIP_A11Y_LABEL, { folderName: name, mentions: mentionCount });
};

export const getPrivateChannelLabel = (name: string, messageCount: number) => {
  return intl.formatToPlainString(t.DM_TOOLTIP_A11Y_LABEL, { name, mentions: messageCount });
};
