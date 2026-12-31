import { isVocal } from '@/shared/lib/channels';
import { getDisplayName } from '@/shared/lib/names';
import { scoreMatch } from './scoreMatch';
import type { QuickSwitcherData, QuickSwitcherHeader, QuickSwitcherResult, QuickSwitcherRow } from './types';

type ResultType = QuickSwitcherResult['type'];

interface Mode {
  prefix: string;
  type: ResultType;
  getTitle: (data: QuickSwitcherData) => string;
}

/** What a search can start with to find only one kind of thing. "@@" has to be tried before "@". */
const MODES: Mode[] = [
  { prefix: '@@', type: 'user', getTitle: () => 'Searching All Users' },
  {
    prefix: '@',
    type: 'user',

    getTitle: ({ currentGuild }) =>
      currentGuild ? `Search friends and users in: ${currentGuild.name}` : 'Searching All Users',
  },
  { prefix: '#', type: 'textChannel', getTitle: () => 'Searching Text Channels' },
  { prefix: '!', type: 'voiceChannel', getTitle: () => 'Searching Voice Channels' },
  { prefix: '*', type: 'guild', getTitle: () => 'Searching Servers' },
];

const MAX_PER_TYPE = 5;
const MAX_WITH_PREFIX = 100;

const MAX_RECENT = 7;

/** Leaves room for the mentions and unread channels under them. */
const MAX_RECENT_WITH_OTHERS = 3;

const createHeader = (text: string): QuickSwitcherHeader => ({ type: 'header', id: text, text });

const getNames = (result: QuickSwitcherResult) => {
  switch (result.type) {
    case 'user':
      return [result.user.nick, result.user.global_name, result.user.username];

    case 'group':
      return [result.group.name, ...result.recipients.map((user) => getDisplayName(user))];

    case 'guild':
      return [result.guild.name];

    default:
      return [result.channel.name];
  }
};

const getResults = ({ users, groups, channels, guilds }: QuickSwitcherData): QuickSwitcherResult[] => [
  ...users.map((entry) => ({ type: 'user' as const, id: entry.user.id, ...entry })),
  ...groups.map((entry) => ({ type: 'group' as const, id: entry.group.id, ...entry })),
  ...guilds.map((entry) => ({ type: 'guild' as const, id: entry.guild.id, ...entry })),
  ...channels.map((entry) => ({
    type: isVocal(entry.channel.type) ? ('voiceChannel' as const) : ('textChannel' as const),
    id: entry.channel.id,
    ...entry,
  })),
];

const rank = (results: QuickSwitcherResult[], query: string, boosts: Record<string, number> = {}) => {
  return results
    .map((result) => ({ result, score: scoreMatch(getNames(result), query) * (boosts[result.id] ?? 1) }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map(({ result }) => result);
};

const isKnownIn = (guildId: string | undefined) => (result: QuickSwitcherResult) => {
  return result.type !== 'user' || !guildId || result.isFriend || result.guildIds?.includes(guildId);
};

/** For an empty search: where you just were, and where something is waiting. */
const getSuggestions = (results: QuickSwitcherResult[], { recentIds = [], currentGuild }: QuickSwitcherData) => {
  const recent = recentIds.flatMap((id) => results.find((result) => result.id === id) ?? []);
  const shownIds = new Set(recent.slice(0, MAX_RECENT_WITH_OTHERS).map(({ id }) => id));

  const takeWhere = (matches: (result: QuickSwitcherResult) => boolean) => {
    const taken = results.filter((result) => !shownIds.has(result.id) && matches(result));

    taken.forEach(({ id }) => shownIds.add(id));

    return taken;
  };

  const mentions = takeWhere((result) => result.type !== 'guild' && (result.mentions ?? 0) > 0);

  const unread = takeWhere((result) => {
    return 'channel' in result && result.isUnread === true && result.channel.guild_id === currentGuild?.id;
  });

  const hasOthers = mentions.length + unread.length > 0;

  const sections: [string, QuickSwitcherResult[]][] = [
    ['Previous Channels', recent.slice(0, hasOthers ? MAX_RECENT_WITH_OTHERS : MAX_RECENT)],
    ['Mentions', mentions],
    ['Unread Channels', unread],
  ];

  return sections.flatMap(([title, rows]) => (rows.length > 0 ? [createHeader(title), ...rows] : []));
};

/** Gives the rows for what's typed, the best ones first. */
export const searchQuickSwitcher = (typed: string, data: QuickSwitcherData): QuickSwitcherRow[] => {
  const mode = MODES.find(({ prefix }) => typed.startsWith(prefix));
  const query = typed.slice(mode?.prefix.length ?? 0).trim();
  const results = getResults(data);

  if (mode) {
    const isInGuild = isKnownIn(mode.prefix === '@' ? data.currentGuild?.id : undefined);
    const candidates = results.filter((result) => result.type === mode.type && isInGuild(result));
    const found = query === '' ? candidates : rank(candidates, query, data.boosts);

    return [createHeader(mode.getTitle(data)), ...found.slice(0, MAX_WITH_PREFIX)];
  }

  if (query === '') {
    return getSuggestions(results, data);
  }

  const counts = new Map<ResultType, number>();

  return rank(results, query, data.boosts).filter(({ type }) => {
    const count = (counts.get(type) ?? 0) + 1;

    counts.set(type, count);

    return count <= MAX_PER_TYPE;
  });
};
