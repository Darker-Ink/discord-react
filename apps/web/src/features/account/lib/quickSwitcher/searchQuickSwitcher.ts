import { intl, t } from '@discord-react/intl';
import { isVocal } from '@/shared/lib/channels';
import { createHeader, getSuggestions } from './getSuggestions';
import { scoreChannel, scoreResult } from './scoreResult';
import type { QuickSwitcherData, QuickSwitcherMode, QuickSwitcherResult, QuickSwitcherRow } from './types';

interface ModeOptions {
  prefix: string;
  getTitle: (data: QuickSwitcherData) => string;

  /** What can be found with it. */
  matches: (result: QuickSwitcherResult, data: QuickSwitcherData) => boolean;

  /** What's there before anything is typed. */
  suggest: (matching: QuickSwitcherResult[], data: QuickSwitcherData) => QuickSwitcherResult[];
}

const suggestRecentAuthors: ModeOptions['suggest'] = (matching, { recentAuthorIds = [] }) => {
  return recentAuthorIds.flatMap((authorId) => matching.find(({ id }) => id === authorId) ?? []);
};

/** The ones in the open server, or in all of them in direct messages. */
const suggestChannels =
  (mode: 'textChannels' | 'voiceChannels'): ModeOptions['suggest'] =>
  (matching, { currentGuild, uses }) => {
    const ownType = mode === 'voiceChannels' ? 'voiceChannel' : 'textChannel';

    return matching
      .flatMap((result) => ('channel' in result ? result : []))
      .filter(({ type, channel }) => !currentGuild || (type === ownType && channel.guild_id === currentGuild.id))
      .map((result) => ({ result, score: scoreChannel(result, '', { uses, mode }) }))
      .toSorted((a, b) => b.score - a.score)
      .map(({ result }) => result);
  };

const MODES: Record<QuickSwitcherMode, ModeOptions> = {
  // Before "@", which it starts with too.
  allUsers: {
    prefix: '@@',
    getTitle: () => intl.string(t.QUICKSWITCHER_QUERYMODE_USERS),
    matches: ({ type }) => type === 'user',
    suggest: suggestRecentAuthors,
  },
  users: {
    prefix: '@',
    suggest: suggestRecentAuthors,

    getTitle: ({ currentGuild }) =>
      currentGuild
        ? intl.formatToPlainString(t.QUICKSWITCHER_QUERYMODE_USERS_IN_GUILD, { name: currentGuild.name })
        : intl.string(t.QUICKSWITCHER_QUERYMODE_USERS),

    matches: (result, { currentGuild }) => {
      return (
        result.type === 'user' &&
        (!currentGuild || result.isFriend === true || currentGuild.id in (result.guildNicks ?? {}))
      );
    },
  },
  textChannels: {
    prefix: '#',
    getTitle: () => intl.string(t.QUICKSWITCHER_QUERYMODE_TEXT_CHANNELS),

    // Voice channels have a chat too.
    matches: (result) => 'channel' in result,
    suggest: suggestChannels('textChannels'),
  },
  voiceChannels: {
    prefix: '!',
    getTitle: () => intl.string(t.QUICKSWITCHER_QUERYMODE_VOICE_CHANNELS),
    matches: ({ type }) => type === 'voiceChannel',
    suggest: suggestChannels('voiceChannels'),
  },
  guilds: {
    prefix: '*',
    getTitle: () => intl.string(t.QUICKSWITCHER_QUERYMODE_GUILDS),
    matches: ({ type }) => type === 'guild',
    suggest: (matching) => matching,
  },
};

const MODE_NAMES = Object.keys(MODES) as QuickSwitcherMode[];

/** Splits what's typed in the prefix, if there is one, and the rest. */
export const parseSearch = (typed: string) => {
  const mode = MODE_NAMES.find((name) => typed.startsWith(MODES[name].prefix));

  return { mode, query: typed.slice(mode ? MODES[mode].prefix.length : 0).trim() };
};

const MAX_PER_KIND = 5;
const MAX_OF_ONE_KIND = 100;

const getResults = ({ users, groups, channels, guilds, pages = [] }: QuickSwitcherData): QuickSwitcherResult[] => [
  ...users.map((entry) => ({ type: 'user' as const, id: entry.user.id, ...entry })),
  ...groups.map((entry) => ({ type: 'group' as const, id: entry.group.id, ...entry })),
  ...channels.map((entry) => ({
    type: isVocal(entry.channel.type) ? ('voiceChannel' as const) : ('textChannel' as const),
    id: entry.channel.id,
    ...entry,
  })),
  ...guilds.map((entry) => ({ type: 'guild' as const, id: entry.guild.id, ...entry })),
  ...pages.map((entry) => ({ type: 'page' as const, id: entry.page.id, ...entry })),
];

/** What people who fit equally well are sorted by. Anything else stays in the order it had. */
const getSortName = (result: QuickSwitcherResult) => {
  return result.type === 'user' ? (result.matchedName ?? result.user.username).toLowerCase() : '';
};

const compareNames = (a: QuickSwitcherResult, b: QuickSwitcherResult) => {
  const [first, second] = [getSortName(a), getSortName(b)];

  if (!first || !second || first === second) {
    return 0;
  }

  return first < second ? -1 : 1;
};

/** The best ones first. */
const rank = (
  results: QuickSwitcherResult[],
  query: string,
  { uses, currentGuild }: QuickSwitcherData,
  mode?: QuickSwitcherMode,
) => {
  return results
    .filter(({ id }) => id !== currentGuild?.id)
    .map((result) => {
      const { score, matchedName } = scoreResult(result, query, { uses, mode });

      return { score, result: result.type === 'user' ? { ...result, matchedName } : result };
    })
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score || compareNames(a.result, b.result))
    .map(({ result }) => result);
};

/** Text and voice channels share their places. */
const getKind = (result: QuickSwitcherResult) => ('channel' in result ? 'channel' : result.type);

/** When there's only one kind of thing, there's space for more of it. */
const limitEachKind = (results: QuickSwitcherResult[]) => {
  const byKind = Object.values(Object.groupBy(results, getKind));
  const max = byKind.length > 1 ? MAX_PER_KIND : MAX_OF_ONE_KIND;
  const shown = new Set(byKind.flatMap((sameKind) => sameKind.slice(0, max)));

  return results.filter((result) => shown.has(result));
};

/** Gives the rows for what's typed, the best ones first. */
export const searchQuickSwitcher = (typed: string, data: QuickSwitcherData): QuickSwitcherRow[] => {
  const { mode, query } = parseSearch(typed);
  const results = getResults(data);

  if (mode) {
    const { matches, suggest, getTitle } = MODES[mode];
    const matching = results.filter((result) => matches(result, data));
    const found = query ? rank(matching, query, data, mode) : suggest(matching, data);

    return [createHeader(getTitle(data)), ...found.slice(0, MAX_OF_ONE_KIND)];
  }

  if (query === '') {
    return getSuggestions(results, data);
  }

  const link = data.readLink?.(query);
  const linkResults: QuickSwitcherResult[] = link ? [{ type: 'link', id: link.url, ...link }] : [];

  return limitEachKind(rank([...linkResults, ...results], query, data));
};
