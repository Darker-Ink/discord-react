import { useCallback, useState } from 'react';
import { useHistoryState } from 'wouter/use-browser-location';

export interface Jump {
  /** Different for every jump, so the same message can be jumped to again. */
  key: number;

  messageId: string;

  /** Highlights it, unless it goes to the first message after it. */
  kind: 'exact' | 'after';

  /** The message with the reply that was clicked, to go back to it. */
  returnId?: string;

  /** Goes there without an animation. */
  isInstant?: boolean;

  /** Doesn't highlight the message. */
  isQuiet?: boolean;
}

type JumpOptions = Partial<Pick<Jump, 'kind' | 'returnId' | 'isInstant' | 'isQuiet'>>;

/** `routeMessageId` is the message in the address. */
export const useJump = (routeMessageId: string | null) => {
  const state = useHistoryState<{ jumpedAt?: number } | null>();
  const [previousRouteKey, setPreviousRouteKey] = useState<string | null>(null);
  const [jump, setJump] = useState<Jump | null>(null);

  const jumpTo = useCallback((messageId: string, { kind = 'exact', ...options }: JumpOptions = {}) => {
    setJump((previous) => ({ key: (previous?.key ?? 0) + 1, messageId, kind, ...options }));
  }, []);

  // A link to the message that's in the address already goes there again.
  const routeKey = routeMessageId && `${routeMessageId}:${state?.jumpedAt ?? ''}`;

  if (routeKey !== previousRouteKey) {
    setPreviousRouteKey(routeKey);

    if (routeMessageId) {
      jumpTo(routeMessageId);
    }
  }

  return { jump, jumpTo };
};
