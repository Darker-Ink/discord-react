import { ErrorCode, ProgramError } from '@/features/programs/lib/ProgramError';
import type { Command } from '@/features/programs/lib/types';

/** What programs can hear about without the user's permission. */
const EVENTS = new Set([
  'ACTIVITY_INVITE',
  'ACTIVITY_JOIN',
  'ACTIVITY_JOIN_REQUEST',
  'ACTIVITY_SPECTATE',
  'GAME_JOIN',
  'GAME_SPECTATE',
]);

const readEvent = (event: string | null | undefined) => {
  if (!event || !EVENTS.has(event)) {
    throw new ProgramError(ErrorCode.InvalidEvent, `Invalid event: ${event}`);
  }

  return event;
};

export const subscribe: Command = (program, { evt }) => {
  const event = readEvent(evt);

  program.events.add(event);

  return { evt: event };
};

export const unsubscribe: Command = (program, { evt }) => {
  const event = readEvent(evt);

  program.events.delete(event);

  return { evt: event };
};
