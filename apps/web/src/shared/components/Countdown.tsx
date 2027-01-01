import { formatCountdown } from '@/shared/lib/formatDuration';
import { useNow } from '@/shared/hooks/useNow';

/** The time left until `end`, like `00h 01m 05s`. */
export const Countdown = ({ end }: { end: number }) => {
  const now = useNow(end);

  return formatCountdown(Math.max(0, Math.ceil((end - now) / 1000)));
};
