import { isVocal } from '@/shared/lib/channels';
import { scoreMatch } from './scoreMatch';
import type { ChannelEntry, GroupEntry, PageEntry, QuickSwitcherResult, UserEntry } from './types';

type Names = (string | null | undefined)[];

const scoreBest = (names: Names, query: string) => Math.max(...names.map((name) => scoreMatch(name, query)));

const FRIEND_BOOST = 0.2;
const DIRECT_MESSAGE_BOOST = 0.1;

const PEOPLE_SCORES = { start: 10, middle: 5, scattered: 1 };

const scoreUser = ({ user, isFriend, hasDirectMessage }: UserEntry, query: string) => {
  const score = scoreBest([user.username, user.nick, user.global_name], query);

  if (score === 0) {
    return 0;
  }

  const boost = 1 + (isFriend ? FRIEND_BOOST : 0) + (hasDirectMessage ? DIRECT_MESSAGE_BOOST : 0);
  const kind = score >= 7 ? 'start' : score >= 5 ? 'middle' : 'scattered';

  return PEOPLE_SCORES[kind] * boost;
};

const MAX_BY_MEMBER = 5;
const EVERY_WORD_IS_SOMEONE = 8;

/** Groups are found by their name, by someone in it, or by several people, like "phi cap". */
const scoreGroup = ({ group, recipients }: GroupEntry, query: string) => {
  const memberNames = recipients.map((user) => [user.username, user.global_name, user.nick]);
  const words = query.toLowerCase().split(/[\s,]+/);

  const isEveryWordSomeone = words.every((word) => {
    return memberNames.some((names) => names.some((name) => name?.toLowerCase().startsWith(word)));
  });

  return Math.max(
    scoreMatch(group.name, query),
    ...memberNames.map((names) => Math.min(MAX_BY_MEMBER, scoreBest(names, query))),
    words.length > 1 && isEveryWordSomeone ? EVERY_WORD_IS_SOMEONE : 0,
  );
};

const MAX_BY_WORDS = 6;

/** The words of a search can be about the channel, its category and its server, like "wumpus general". */
const scoreChannel = ({ channel, guildName, categoryName }: ChannelEntry, query: string) => {
  const name = channel.name ?? '';
  const penalty = isVocal(channel.type) ? 1 : 0;
  const whole = Math.max(scoreMatch(name, query, !query.includes(' ')), scoreMatch(name, query.replaceAll(' ', '-')));

  if (whole > 0) {
    return whole - penalty;
  }

  const words = query.split(' ').filter(Boolean);
  const nameScores = words.map((word) => scoreMatch(name, word));

  const placeScores = words.map((word) => {
    return Math.max(scoreMatch(guildName, word, false), scoreMatch(categoryName, word, false)) / 2;
  });

  const isAboutChannel = nameScores.some((score) => score > 0);
  const isEveryWordFound = words.every((_, index) => nameScores[index] + placeScores[index] > 0);

  if (!isAboutChannel || !isEveryWordFound) {
    return 0;
  }

  const places = words.map((_, index) => (nameScores[index] > 0 ? 0 : placeScores[index]));
  const total = Math.max(...nameScores) + places.reduce((sum, score) => sum + score, 0);

  return Math.min(MAX_BY_WORDS, total) - penalty;
};

const scorePage = ({ page }: PageEntry, query: string) => scoreBest([page.name, ...(page.aliases ?? [])], query);

/** Above everything else. */
const LINK_SCORE = 11;

/** How well something matches the search, or 0 when it doesn't. */
export const scoreResult = (result: QuickSwitcherResult, query: string) => {
  switch (result.type) {
    case 'user':
      return scoreUser(result, query);

    case 'group':
      return scoreGroup(result, query);

    case 'guild':
      return scoreMatch(result.guild.name, query);

    case 'page':
      return scorePage(result, query);

    case 'link':
      return LINK_SCORE;

    default:
      return scoreChannel(result, query);
  }
};
