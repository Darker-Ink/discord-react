import { Fragment } from 'react';
import { getCountdownParts } from '@/shared/lib/formatDuration';
import { useNow } from '@/shared/hooks/useNow';

interface CountdownProps {
  end: number;
  hasUnits?: boolean;
}

/** The time left until `end`, like `00h 01m 05s`, or `00:01:05` without the units. */
export const Countdown = ({ end, hasUnits = true }: CountdownProps) => {
  const now = useNow(end);
  const parts = getCountdownParts(Math.max(0, Math.ceil((end - now) / 1000)));

  return (
    <span>
      {parts.map(({ value, unit }, index) => (
        <Fragment key={unit}>
          {hasUnits || index === 0 ? ' ' : ':'}

          <span>
            {value}
            {hasUnits && unit}
          </span>
        </Fragment>
      ))}
    </span>
  );
};
