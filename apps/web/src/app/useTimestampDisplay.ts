import { messages } from '@discord/settings';
import type { MessageTimestampDisplay } from 'discord-mana';
import { useMemo } from 'react';

export const useTimestampDisplay = (): MessageTimestampDisplay => {
  const hasSeconds = messages.use('timestampSeconds');
  const isAlwaysShown = messages.use('everyTimestamp');

  return useMemo(() => ({ hasSeconds, isAlwaysShown }), [hasSeconds, isAlwaysShown]);
};
