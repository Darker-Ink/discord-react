import { HOUR } from '@discord/core';
import { createStore } from 'zustand/vanilla';

interface PruneEstimate {
  count: number;
  isFinished: boolean;
  countedAt: number;
}

interface PruneTarget {
  guildId: string;
  days: number;
  roleIds: string[];
}

/** They're kept when the modal closes, because counting takes the server a while. */
export const pruneEstimatesStore = createStore<Record<string, PruneEstimate>>(() => ({}));

export const getEstimateKey = ({ guildId, days, roleIds }: PruneTarget) =>
  `${guildId}:${days}:${roleIds.toSorted().join(',')}`;

export const isFresh = ({ countedAt }: PruneEstimate) => Date.now() - countedAt < HOUR;

/** Parts of a count can arrive late, so a count never goes down, and not past a finished one. */
export const saveEstimate = (target: PruneTarget, count: number, isFinished: boolean) => {
  const key = getEstimateKey(target);

  pruneEstimatesStore.setState((estimates) => {
    const known = estimates[key];

    if (known && isFresh(known) && (known.isFinished || known.count > count)) {
      return estimates;
    }

    return { ...estimates, [key]: { count, isFinished, countedAt: Date.now() } };
  });
};

export const clearEstimates = () => pruneEstimatesStore.setState({}, true);
