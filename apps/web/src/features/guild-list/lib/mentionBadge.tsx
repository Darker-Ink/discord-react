import { getBadgeWidthForValue, type BlobMaskProps } from 'discord-mana';
import { MentionBadge } from '@/shared/components/MentionBadge';

/** Props for the BlobMask, which also cuts a hole for the badge. */
export const getMentionBadge = (
  count: number,
  isLowImportance = false,
): Pick<BlobMaskProps, 'lowerBadge' | 'lowerBadgeSize'> => {
  if (count === 0) {
    return {};
  }

  return {
    lowerBadge: <MentionBadge count={count} isLowImportance={isLowImportance} />,
    lowerBadgeSize: { width: getBadgeWidthForValue(count) },
  };
};
