import { intl, t } from '@discord-react/intl';
import { Tooltip } from 'discord-mana';
import { useEffect, useState, type ReactNode } from 'react';

const SHOW_DELAY = 500;
const COPIED_DURATION = 1000;

/** How soon to copy again to get further in the list. */
const STREAK_DURATION = 2000;

const SUCCESS_MESSAGES = [
  t.COPY_SUCCESS_1,
  t.COPY_SUCCESS_2,
  t.COPY_SUCCESS_3,
  t.COPY_SUCCESS_4,
  t.COPY_SUCCESS_5,
  t.COPY_SUCCESS_6,
  t.COPY_SUCCESS_7,
  t.COPY_SUCCESS_8,
  t.COPY_SUCCESS_9,
  t.COPY_SUCCESS_10,
  t.COPY_SUCCESS_11,
];

interface CopyTooltipProps {
  /** What's copied. */
  value: string;

  text: string;
  children: (copyProps: { onClick: () => void }) => ReactNode;
}

/** Copies something when it's clicked and says so, with more excitement each time. */
export const CopyTooltip = ({ value, text, children }: CopyTooltipProps) => {
  // A new object for every copy, so that the time starts again.
  const [lastCopy, setLastCopy] = useState({ count: 0 });
  const [isCopied, setCopied] = useState(false);

  useEffect(() => {
    if (lastCopy.count === 0) {
      return;
    }

    const copiedTimeout = setTimeout(() => setCopied(false), COPIED_DURATION);
    const streakTimeout = setTimeout(() => setLastCopy({ count: 0 }), STREAK_DURATION);

    return () => {
      clearTimeout(copiedTimeout);
      clearTimeout(streakTimeout);
    };
  }, [lastCopy]);

  const copy = () => {
    void navigator.clipboard.writeText(value);
    setLastCopy({ count: isCopied ? lastCopy.count : Math.min(lastCopy.count + 1, SUCCESS_MESSAGES.length) });
    setCopied(true);
  };

  const message = SUCCESS_MESSAGES[Math.max(lastCopy.count - 1, 0)];

  return (
    <Tooltip
      text={isCopied ? intl.string(message) : text}
      delay={SHOW_DELAY}
      forceOpen={isCopied}
      variant={isCopied ? 'positive' : 'default'}
    >
      {children({ onClick: copy })}
    </Tooltip>
  );
};
