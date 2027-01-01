import { MINUTE } from '@discord/core';
import { Text, Tooltip } from 'discord-mana';
import { useEffect, useState } from 'react';
import { formatLongDate } from '@/features/members/lib/timeSince';

/** How often a text like "3 mins ago" is checked. */
const UPDATE_TIME = MINUTE / 6;

interface DateCellProps {
  time: number;
  getText: (time: number) => string;
  isLong: boolean;

  /** The table is sorted by it. */
  isSorted: boolean;
}

/** How long something is ago, with the exact time in a tooltip. */
export const DateCell = ({ time, getText, isLong, isSorted }: DateCellProps) => {
  const [, setUpdates] = useState(0);
  const color = isSorted ? 'text-brand' : 'text-default';

  useEffect(() => {
    const timer = setInterval(() => setUpdates((count) => count + 1), UPDATE_TIME);

    return () => clearInterval(timer);
  }, []);

  if (isLong) {
    return (
      <Text variant="body-sm/medium" color={color}>
        {formatLongDate(time)}
      </Text>
    );
  }

  return (
    <Tooltip align="left" __unsupportedReactNodeAsText={formatLongDate(time)}>
      <Text variant="body-sm/medium" color={color}>
        {getText(time)}
      </Text>
    </Tooltip>
  );
};
