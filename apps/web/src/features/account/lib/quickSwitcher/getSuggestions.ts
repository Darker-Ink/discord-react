import { intl, t } from '@discord-react/intl';
import type { QuickSwitcherData, QuickSwitcherHeader, QuickSwitcherResult, QuickSwitcherRow } from './types';

const MAX_RECENT = 7;

/** Leaves room for what's under them. */
const MAX_RECENT_WITH_OTHERS = 3;

export const createHeader = (text: string): QuickSwitcherHeader => ({ type: 'header', id: text, text });

/** For an empty search: where you just were, and where something is waiting. */
export const getSuggestions = (results: QuickSwitcherResult[], data: QuickSwitcherData): QuickSwitcherRow[] => {
  const { recentIds = [], draftIds = [], currentGuild, currentChannelId } = data;

  const find = (ids: string[]) => {
    return ids
      .filter((id) => id !== currentChannelId)
      .flatMap((id) => results.find((result) => result.id === id) ?? []);
  };

  const recent = find(recentIds);
  const shownIds = new Set([currentChannelId, ...recent.slice(0, MAX_RECENT_WITH_OTHERS).map(({ id }) => id)]);

  const take = (candidates: QuickSwitcherResult[]) => {
    const taken = candidates.filter(({ id }) => !shownIds.has(id));

    taken.forEach(({ id }) => shownIds.add(id));

    return taken;
  };

  const drafts = take(find(draftIds));
  const mentions = take(results.filter((result) => 'mentions' in result && (result.mentions ?? 0) > 0));

  const unread = take(
    results.filter((result) => {
      return 'channel' in result && result.isUnread === true && result.channel.guild_id === currentGuild?.id;
    }),
  );

  const hasOthers = drafts.length + mentions.length + unread.length > 0;

  const sections: [string, QuickSwitcherResult[]][] = [
    [intl.string(t.QUICKSWITCHER_LAST_CHANNEL), recent.slice(0, hasOthers ? MAX_RECENT_WITH_OTHERS : MAX_RECENT)],
    [intl.string(t.QUICKSWITCHER_DRAFTS), drafts],
    [intl.string(t.QUICKSWITCHER_MENTIONS), mentions],
    [intl.string(t.QUICKSWITCHER_UNREAD_CHANNELS), unread],
  ];

  return sections.flatMap(([title, rows]) => (rows.length > 0 ? [createHeader(title), ...rows] : []));
};
