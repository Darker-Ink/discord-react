import { Fragment } from 'react';
import { formatCountdown } from '@/shared/lib/formatDuration';
import { useNow } from '@/shared/hooks/useNow';

/** The time left until `end`, like `00h 01m 05s`. */
export const Countdown = ({ end }: { end: number }) => {
  const now = useNow(end);
  const parts = formatCountdown(Math.max(0, Math.ceil((end - now) / 1000))).split(' ');

  return (
    <span>
      {parts.map((part, index) => (
        <Fragment key={parts.length - index}>
          {' '}
          <span>{part}</span>
        </Fragment>
      ))}
    </span>
  );
};
