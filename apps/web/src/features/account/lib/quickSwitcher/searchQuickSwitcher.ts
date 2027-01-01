import { intl, t } from '@discord-react/intl';
import { isVocal } from '@/shared/lib/channels';
import { createHeader, getSuggestions } from './getSuggestions';
import { scoreResult } from './scoreResult';
import type { QuickSwitcherData, QuickSwitcherResult, QuickSwitcherRow } from './types';

interface Mode {
  prefix: string;
  getTitle: (data: QuickSwitcherData) => string;

  /** What can be found with it. */
  matches: (result: QuickSwitcherResult, data: QuickSwitcherData) => boolean;

  /** What's there before anything is typed. */
  suggest: (matching: QuickSwitcherResult[], data: QuickSwitcherData) => QuickSwitcherResult[];
}

const suggestRecentAuthors: Mode['suggest'] = (matching, { recentAuthorIds = [] }) => {
  return recentAuthorIds.flatMap((authorId) => matching.find(({ id }) => id === authorId) ?? []);
};

const suggestFromCurrentGuild =
  (type: 'textChannel' | 'voiceChannel'): Mode['suggest'] =>
  (matching, { currentGuild }) => {
    return matching.filter((result) => {
      return result.type === type && (!currentGuild || result.channel.guild_id === currentGuild.id);
    });
  };

/** What a search can start with to find only one kind of thing. "@@" has to be tried before "@". */
const MODES: Mode[] = [
  {
    prefix: '@@',
    getTitle: () => intl.string(t.QUICKSWITCHER_QUERYMODE_USERS),
    matches: ({ type }) => type === 'user',
    suggest: suggestRecentAuthors,
  },
  {
    prefix: '@',
    suggest: suggestRecentAuthors,

    getTitle: ({ currentGuild }) =>
      currentGuild
        ? intl.formatToPlainString(t.QUICKSWITCHER_QUERYMODE_USERS_IN_GUILD, { name: currentGuild.name })
        : intl.string(t.QUICKSWITCHER_QUERYMODE_USERS),

    matches: (result, { currentGuild }) => {
      return (
        result.type === 'user' &&
        (!currentGuild || result.isFriend === true || result.guildIds?.includes(currentGuild.id) === true)
      );
    },
  },
  {
    prefix: '#',
    getTitle: () => intl.string(t.QUICKSWITCHER_QUERYMODE_TEXT_CHANNELS),

    // Voice channels have a chat too.
    matches: (result) => 'channel' in result,
    suggest: suggestFromCurrentGuild('textChannel'),
  },
  {
    prefix: '!',
    getTitle: () => intl.string(t.QUICKSWITCHER_QUERYMODE_VOICE_CHANNELS),
    matches: ({ type }) => type === 'voiceChannel',
    suggest: suggestFromCurrentGuild('voiceChannel'),
  },
  {
    prefix: '*',
    getTitle: () => intl.string(t.QUICKSWITCHER_QUERYMODE_GUILDS),
    matches: ({ type }) => type === 'guild',
    suggest: (matching) => matching,
  },
];

const MAX_PER_TYPE = 5;
const MAX_OF_ONE_TYPE = 100;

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

/** The best ones first. What fits as well stays in the order it had. */
const rank = (results: QuickSwitcherResult[], query: string, { boosts = {}, currentGuild }: QuickSwitcherData) => {
  return results
    .filter(({ id }) => id !== currentGuild?.id)
    .map((result) => ({ result, score: scoreResult(result, query) * (boosts[result.id] ?? 1) }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map(({ result }) => result);
};

const limitEachType = (results: QuickSwitcherResult[]) => {
  const byType = Object.values(Object.groupBy(results, ({ type }) => type));
  const max = byType.length > 1 ? MAX_PER_TYPE : MAX_OF_ONE_TYPE;
  const shown = new Set(byType.flatMap((sameType) => sameType.slice(0, max)));

  return results.filter((result) => shown.has(result));
};

/** Gives the rows for what's typed, the best ones first. */
export const searchQuickSwitcher = (typed: string, data: QuickSwitcherData): QuickSwitcherRow[] => {
  const mode = MODES.find(({ prefix }) => typed.startsWith(prefix));
  const query = typed.slice(mode?.prefix.length ?? 0).trim();
  const results = getResults(data);

  if (mode) {
    const matching = results.filter((result) => mode.matches(result, data));
    const found = query ? rank(matching, query, data) : mode.suggest(matching, data);

    return [createHeader(mode.getTitle(data)), ...found.slice(0, MAX_OF_ONE_TYPE)];
  }

  if (query === '') {
    return getSuggestions(results, data);
  }

  const link = data.readLink?.(query);
  const linkResults: QuickSwitcherResult[] = link ? [{ type: 'link', id: link.url, ...link }] : [];

  return limitEachType(rank([...linkResults, ...results], query, data));
};
