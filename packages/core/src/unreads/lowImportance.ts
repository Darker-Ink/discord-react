import { ReadStateFlags } from '@core/constants';

/** Whether none of the counted messages mention the user. */
export const isLowImportance = (flags: number | null) => Boolean((flags ?? 0) & ReadStateFlags.IsMentionLowImportance);

export const setLowImportance = (flags: number | null, isLow: boolean) => {
  return isLow
    ? (flags ?? 0) | ReadStateFlags.IsMentionLowImportance
    : flags && flags & ~ReadStateFlags.IsMentionLowImportance;
};
