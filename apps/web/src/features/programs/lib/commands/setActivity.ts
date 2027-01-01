import { client } from '@/shared/lib/client';
import { checkActivityArgs, type SentActivity } from '@/features/programs/lib/activitySchema';
import { createActivity } from '@/features/programs/lib/createActivity';
import { isConnected } from '@/features/programs/lib/connected';
import { ErrorCode, ProgramError } from '@/features/programs/lib/ProgramError';
import type { Command } from '@/features/programs/lib/types';

/** Shows what the user does in a program. Without an activity, nothing of it is shown anymore. */
export const setActivity: Command = async (program, { args }) => {
  const problem = checkActivityArgs(args ?? {});

  if (problem) {
    throw new ProgramError(ErrorCode.InvalidPayload, problem);
  }

  const { pid, activity } = (args ?? {}) as { pid?: number; activity?: SentActivity | null };

  if (pid === undefined) {
    throw new ProgramError(ErrorCode.InvalidCommand, 'nonzero pid required');
  }

  const shown = activity ? await createActivity(program.application, activity) : null;

  // It can be gone by the time the pictures are found.
  if (isConnected(program)) {
    client.appActivities.set(program.id, shown);
  }

  return shown?.activity ?? null;
};
