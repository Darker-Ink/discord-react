import type { APIApplication } from 'discord-api-types/v10';
import { LinkedGameType } from '@core/constants';

interface LinkedGames {
  linked_games?: { type: number }[];
}

/** Whether an app is a game's own one. Its widget shows someone's stats in the game then. */
export const hasOfficialGame = (application: APIApplication & LinkedGames) => {
  return application.linked_games?.some(({ type }) => type === LinkedGameType.Official) ?? false;
};
