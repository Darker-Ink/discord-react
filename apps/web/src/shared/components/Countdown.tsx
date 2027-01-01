import { Fragment } from 'react';
import { getCountdownParts } from '@/shared/lib/formatDuration';
import { useNow } from '@/shared/hooks/useNow';

/** The time left until `end`, like `00h 01m 05s`. */
export const Countdown = ({ end }: { end: number }) => {
  const now = useNow(end);
  const parts = getCountdownParts(Math.max(0, Math.ceil((end - now) / 1000)));

  return (
    <span>
      {parts.map(({ value, unit }) => (
        <Fragment key={unit}>
          {' '}

          <span>
            {value}
            {unit}
          </span>
        </Fragment>
      ))}
    </span>
  );
};
