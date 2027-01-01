import { MINUTE } from '@discord/core';
import { client } from '@/shared/lib/client';
import type { LauncherApp } from './types';

export interface DirectoryPage {
  applications: LauncherApp[];
  pages: number;
}

/** Discord keeps an answer for this long. */
const MAX_AGE = 10 * MINUTE;

const FAILED: DirectoryPage = { applications: [], pages: 0 };

const answers = new Map<string, { time: number; page: Promise<DirectoryPage> }>();

client.subscribe('LOGOUT', () => answers.clear());

/** A page of the apps that anyone can add, from 1. It's empty when it fails. */
export const searchDirectory = (query: string, guildId: string | undefined, page: number): Promise<DirectoryPage> => {
  const key = JSON.stringify([query, guildId, page]);
  const known = answers.get(key);

  if (known && Date.now() - known.time < MAX_AGE) {
    return known.page;
  }

  const answer = client.applications.search(query, { guildId, page }).catch(() => {
    answers.delete(key);

    return FAILED;
  });

  answers.set(key, { time: Date.now(), page: answer });

  return answer;
};
