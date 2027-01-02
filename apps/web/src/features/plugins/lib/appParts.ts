import * as core from '@discord/core';
import * as mana from 'discord-mana';
import { client } from '@/shared/lib/client';

/** What plugins get of the app's own code. Loaded late: it mustn't run before their patches, and it's all of discord-mana. */
export const appParts = { client, core, mana };

export type AppParts = typeof appParts;
