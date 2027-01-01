import { intl, t } from '@discord-react/intl';

export interface RowState {
  isUnread: boolean;
  isMuted: boolean;
}

interface DirectMessageDetails {
  name: string;
  statusName: string | null;
  isBlocked: boolean;

  /** Also when they're blocked. */
  isIgnored: boolean;
}

/** "unread, Otto (direct message), Online" */
export const getDirectMessageLabel = (details: DirectMessageDetails, { isUnread, isMuted }: RowState) => {
  const { name, statusName, isBlocked, isIgnored } = details;
  const label = isUnread ? t.DIRECT_MESSAGE_A11Y_LABEL_WITH_UNREADS : t.DIRECT_MESSAGE_A11Y_LABEL;
  const parts: (string | null)[] = [intl.formatToPlainString(label, { channelName: name })];

  if (isBlocked || isIgnored) {
    parts.unshift(intl.string(isBlocked ? t.CHANNEL_BLOCKED_A11Y_LABEL : t.CHANNEL_IGNORED_A11Y_LABEL));
  }

  parts.push(isMuted ? intl.string(t.CHANNEL_MUTED_A11Y_HINT) : statusName);

  return parts.filter(Boolean).join(', ');
};

interface GroupDetails {
  name: string;

  /** How many there are, as text. */
  members: string;
}

/** "Book club (group message), 4 Members" */
export const getGroupLabel = ({ name, members }: GroupDetails, { isUnread, isMuted }: RowState) => {
  const label = isUnread ? t.GROUP_MESSAGE_A11Y_LABEL_WITH_UNREADS : t.GROUP_MESSAGE_A11Y_LABEL;
  const parts = [intl.formatToPlainString(label, { channelName: name }), members];

  if (isMuted) {
    parts.push(intl.string(t.CHANNEL_MUTED_A11Y_HINT));
  }

  return parts.join(', ');
};
