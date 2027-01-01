import { getUses } from '@/features/account/lib/quickSwitcher/getUses';
import { scoreResult } from '@/features/account/lib/quickSwitcher/scoreResult';
import type { QuickSwitcherResult } from '@/features/account/lib/quickSwitcher/types';
import { isVocal } from '@/shared/lib/channels';
import { getDestinationId, getDestinationName, type Destination } from './destinations';

type ResultType = QuickSwitcherResult['type'];

/** What a search can start with to find only one kind, like in the quick switcher. */
const PREFIXES: Record<string, ResultType> = { '@': 'user', '#': 'textChannel', '!': 'voiceChannel' };

/** These work in the quick switcher, but there's nothing for them here. */
const USELESS_PREFIX = /^(@@|[*$])/;

const MAX_PER_TYPE = 20;
const MAX_OF_ONE_TYPE = 50;

export interface DestinationSearch {
  text: string;

  /** Finds only these. */
  only?: ResultType;
}

export const parseSearch = (typed: string): DestinationSearch => {
  const only = USELESS_PREFIX.test(typed) ? undefined : PREFIXES[typed[0]];

  return { text: (only ? typed.slice(1) : typed.replace(USELESS_PREFIX, '')).trim(), only };
};

const toResult = (destination: Destination): QuickSwitcherResult => {
  const id = getDestinationId(destination);

  switch (destination.type) {
    case 'user':
      return { type: 'user', id, user: destination.user, directMessageId: destination.channelId };

    case 'group': {
      const { channel, recipients } = destination;

      return { type: 'group', id, group: { ...channel, name: getDestinationName(destination) }, recipients };
    }

    case 'channel': {
      const { channel, guild, parent } = destination;

      return {
        type: isVocal(channel.type) ? 'voiceChannel' : 'textChannel',
        id,
        channel,
        guildName: guild?.name ?? '',
        categoryName: parent?.name ?? undefined,
      };
    }
  }
};

export const isOfType = (destination: Destination, type: ResultType) => toResult(destination).type === type;

/** The best ones first. */
export const searchDestinations = (destinations: Destination[], { text, only }: DestinationSearch) => {
  const context = { uses: getUses() };
  const counts = new Map<ResultType, number>();
  const max = only ? MAX_OF_ONE_TYPE : MAX_PER_TYPE;

  return destinations
    .map((destination) => ({ destination, result: toResult(destination) }))
    .filter(({ result }) => !only || result.type === only)
    .map(({ destination, result }) => ({
      destination,
      type: result.type,
      score: scoreResult(result, text, context).score,
    }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .filter(({ type }) => {
      const count = (counts.get(type) ?? 0) + 1;

      counts.set(type, count);

      return count <= max;
    })
    .map(({ destination }) => destination);
};
