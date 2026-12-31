import { getBadgeWidthForValue, NumberBadge, type BlobMaskProps } from 'discord-mana';

/** Props for the BlobMask, which also cuts a hole for the badge. */
export const getMentionBadge = (count: number): Pick<BlobMaskProps, 'lowerBadge' | 'lowerBadgeSize'> => {
  if (count === 0) {
    return {};
  }

  return {
    lowerBadge: <NumberBadge count={count} />,
    lowerBadgeSize: { width: getBadgeWidthForValue(count) },
  };
};
