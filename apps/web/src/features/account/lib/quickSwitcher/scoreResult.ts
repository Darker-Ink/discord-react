import { isVocal } from '@/shared/lib/channels';
import { getUserTag } from '@/shared/lib/names';
import { isScattered, removeAccents, scoreMatch } from './scoreMatch';
import type {
  ChannelEntry,
  GroupEntry,
  PageEntry,
  QuickSwitcherData,
  QuickSwitcherMode,
  QuickSwitcherResult,
  UserEntry,
} from './types';

export interface ScoreContext extends Pick<QuickSwitcherData, 'uses'> {
  mode?: QuickSwitcherMode;
}

const EXACT = 10;

const scoreBest = (names: (string | null | undefined)[], query: string) => {
  return Math.max(0, ...names.map((name) => scoreMatch(name, query)));
};

/** From 1 for places that are never opened up to 2 for the one that's opened the most. */
const getBoost = ({ uses = {} }: ScoreContext, placeId = '') => {
  return 1 + (uses[placeId] ?? 0) / Math.max(1, ...Object.values(uses));
};

const scorePersonName = (name: string, query: string): number => {
  const text = name.toLowerCase();

  if (text.startsWith(query)) {
    return 10;
  }

  if (text.includes(query)) {
    return 5;
  }

  return isScattered(removeAccents(text), query) || isScattered(removeAccents(text), removeAccents(query)) ? 1 : 0;
};

const FRIEND_BOOST = 0.2;
const DIRECT_MESSAGE_BOOST = 0.1;

/** People are also found by their names in servers, and shown with the name that fits best. */
const scoreUser = ({ user, guildNicks = {} }: UserEntry, query: string) => {
  const tag = getUserTag(user);

  if (query === user.id) {
    return { score: EXACT, matchedName: undefined };
  }

  const names = [tag, user.nick, user.global_name, ...Object.values(guildNicks)].filter((name) => name != null);
  const scores = names.map((name) => scorePersonName(name, query.toLowerCase()));
  const score = Math.max(...scores);
  const name = names[scores.indexOf(score)];

  return { score, matchedName: name === tag ? undefined : name };
};

const MAX_BY_MEMBER = 5;
const EVERY_WORD_IS_SOMEONE = 8;

/** Shorter words have to be someone's whole name. */
const MIN_PREFIX_LENGTH = 3;

/** In longer words the last letter can be wrong. */
const LENGTH_WITH_TYPO = 6;

const isNamed = (names: string[], word: string) => {
  const start = word.length >= LENGTH_WITH_TYPO ? word.slice(0, -1) : word;

  return names.some((name) =>
    name.split(/\s+/).some((part) => {
      return word.length < MIN_PREFIX_LENGTH ? part === word : part.length >= word.length && part.startsWith(start);
    }),
  );
};

/** Whether each word can be the name of another person. */
const isEveryoneNamed = (people: string[][], [word, ...others]: string[]): boolean => {
  return (
    word === undefined ||
    people.some((names, index) => isNamed(names, word) && isEveryoneNamed(people.toSpliced(index, 1), others))
  );
};

/** Groups are found by their name, by someone in it, or by several people, like "phi cap". */
const scoreGroup = ({ group, recipients }: GroupEntry, query: string) => {
  const people = recipients.map((user) => [user.username, user.global_name, user.nick]);

  const words = removeAccents(query)
    .split(/[\s,]+/)
    .filter(Boolean);

  const plainNames = people.map((names) => names.flatMap((name) => (name ? removeAccents(name) : [])));

  return Math.max(
    scoreMatch(group.name, query),
    ...people.map((names) => Math.min(MAX_BY_MEMBER, scoreBest(names, query))),
    words.length > 1 && isEveryoneNamed(plainNames, words) ? EVERY_WORD_IS_SOMEONE : 0,
  );
};

interface Term {
  text: string;

  /** All that was typed, and not only one of its words. */
  isWhole: boolean;
}

/** Finds the term that fits a name best. The others are left for the places that the channel is in. */
const takeBestTerm = (name: string | null | undefined, terms: Term[], canScatter: boolean) => {
  const scores = terms.map(({ text, isWhole }) => {
    const score = scoreMatch(name, text, canScatter);

    return isWhole ? Math.max(score, scoreMatch(name, text.replace(' ', '-'), canScatter)) : score;
  });

  const score = Math.max(...scores);
  const best = terms[scores.indexOf(score)];

  if (score === 0) {
    return { score, others: terms };
  }

  return { score, others: best.isWhole ? [] : terms.filter((term) => term !== best) };
};

const MAX_WITH_PLACES = 6;
const START = 7;
const RECENT_BONUS = 3;

/** The words of a search can be about the channel, its category and its server, like "wumpus general". */
const scoreChannelName = ({ channel, guildName, categoryName }: ChannelEntry, query: string) => {
  const words = query.split(' ').map((text): Term => ({ text, isWhole: false }));
  const terms = query.includes(' ') ? [{ text: query, isWhole: true }, ...words] : words;
  const own = takeBestTerm(channel.name, terms, true);

  if (own.score === 0 || own.others.length === 0) {
    return own.score;
  }

  const guild = takeBestTerm(guildName, own.others, false);
  const category = guild.others.length > 0 ? takeBestTerm(categoryName, guild.others, false) : { score: 0, others: [] };

  // A word that fits nothing.
  if (category.others.some(({ isWhole }) => !isWhole)) {
    return 0;
  }

  return Math.min(MAX_WITH_PLACES, own.score + (guild.score + category.score) / 2);
};

/** An empty search fits every channel. The ones that were used before come first then. */
export const scoreChannel = (entry: ChannelEntry, query: string, { uses = {}, mode }: ScoreContext) => {
  const { id, type } = entry.channel;
  const isLessWanted = mode !== 'voiceChannels' && isVocal(type);
  const score = query === id ? EXACT : scoreChannelName(entry, query);

  if (score === 0) {
    return 0;
  }

  const wanted = isLessWanted ? Math.max(score - 1, 0.5) : score;

  return Math.min(wanted + (uses[id] ? RECENT_BONUS : 0), wanted >= START ? 10 : 7);
};

const scorePage = ({ page }: PageEntry, query: string) => scoreBest([page.name, ...(page.aliases ?? [])], query);

/** Above everything else. */
const LINK_SCORE = 11;

interface Score {
  score: number;

  /** For people, when it isn't their username. */
  matchedName?: string;
}

/** How well something matches the search, or 0 when it doesn't. */
export const scoreResult = (result: QuickSwitcherResult, query: string, context: ScoreContext): Score => {
  switch (result.type) {
    case 'user': {
      const { score, matchedName } = scoreUser(result, query);
      const friendBoost = result.isFriend ? FRIEND_BOOST : 0;
      const directMessageBoost = result.directMessageId ? DIRECT_MESSAGE_BOOST : 0;

      return {
        score: score * (getBoost(context, result.directMessageId) + friendBoost + directMessageBoost),
        matchedName,
      };
    }

    case 'group':
      return { score: scoreGroup(result, query) * getBoost(context, result.id) };

    case 'guild':
      return {
        score: (query === result.id ? EXACT : scoreMatch(result.guild.name, query)) * getBoost(context, result.id),
      };

    case 'page':
      return { score: scorePage(result, query) };

    case 'link':
      return { score: LINK_SCORE };

    default: {
      const score = scoreChannel(result, query, context);
      const canBoost = (result.type === 'voiceChannel') === (context.mode === 'voiceChannels');

      return { score: canBoost ? score * getBoost(context, result.id) : score };
    }
  }
};
