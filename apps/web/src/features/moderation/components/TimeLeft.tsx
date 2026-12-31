import { useEffect, useState } from 'react';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "1d 02h 03m 04s" */
const formatTimeLeft = (milliseconds: number) => {
  const days = Math.floor(milliseconds / DAY);
  const hours = Math.floor((milliseconds % DAY) / HOUR);
  const minutes = Math.floor((milliseconds % HOUR) / MINUTE);
  const seconds = Math.floor((milliseconds % MINUTE) / SECOND);

  const pad = (value: number, unit: string) => `${String(value).padStart(2, '0')}${unit}`;

  return [...(days > 0 ? [pad(days, 'd')] : []), pad(hours, 'h'), pad(minutes, 'm'), pad(seconds, 's')].join(' ');
};

interface TimeLeftProps {
  /** An ISO date. */
  until: string;

  onEnd: () => void;
}

export const TimeLeft = ({ until, onEnd }: TimeLeftProps) => {
  const [now, setNow] = useState(Date.now);
  const timeLeft = Math.max(0, Date.parse(until) - now);
  const isOver = timeLeft === 0;

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), SECOND);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isOver) {
      onEnd();
    }
  }, [isOver, onEnd]);

  return <strong>{formatTimeLeft(timeLeft)}</strong>;
};
