import type { RunningProgram } from '@discord/core';
import { client } from '@/shared/lib/client';

let programs: string[] = [];
let patterns: RegExp[] = [];

/** Without the list, a few programs count as games that aren't. */
export const loadExclusions = async () => {
  try {
    const list = await client.games.loadExclusions();

    programs = (list.executables ?? []).map((name) => name.toLowerCase());
    patterns = (list.patterns ?? []).map((pattern) => new RegExp(pattern, 'i'));
  } catch {
    // It's asked for again after the next start.
  }
};

/** Discord knows that it isn't a game. What it found by the name of the program is one. */
export const isExcluded = ({ gameId, distributor, exePath }: RunningProgram) => {
  if (!exePath || (gameId && !distributor)) {
    return false;
  }

  const path = exePath.toLowerCase();

  return programs.some((name) => path.includes(name)) || patterns.some((pattern) => pattern.test(exePath));
};
