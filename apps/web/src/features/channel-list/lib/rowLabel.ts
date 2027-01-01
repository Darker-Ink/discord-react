import type { ChannelUnread } from '@discord-react/core';

interface RowLabelOptions extends Pick<ChannelUnread, 'isUnread' | 'mentionCount'> {
  name: string;

  /** What it is, like "Text channel". */
  kind: string;
}

/** What screen readers say for a row, like "3 mentions, general, Text channel". */
export const getRowLabel = ({ name, kind, isUnread, mentionCount }: RowLabelOptions) => {
  const state = mentionCount > 0 ? `${mentionCount} mentions` : isUnread && 'unread';

  return [state, name, kind].filter(Boolean).join(', ');
};
