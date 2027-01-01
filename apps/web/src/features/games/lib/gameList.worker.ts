import type { KnownGame } from '@discord/core';

/** As Discord's CDN has them. */
interface ListedGame {
  id: string;
  name: string;
  executables?: { name: string; arguments?: string | null }[] | null;
  third_party_skus?: KnownGame['thirdPartySkus'] | null;
}

/** Recorders and music players are in Discord's list too. */
const NO_GAMES = new Set([
  'obs/obs.exe',
  'obs32.exe',
  'obs64.exe',
  'obs.app',
  'obs',
  'xsplit.gamecaster.exe',
  'xsplit.core.exe',
  'gamecaster.exe',
  'bebo.exe',
  'streamlabs obs.exe',
  'streamlabs desktop.exe',
  'streamlabs desktop.app',
  'twitchstudio.exe',
  'twitch studio.app',
  'spotify.exe',
  'spotify.app',
  'spotify',
]);

const isNoGame = ({ executables }: ListedGame) => {
  return executables?.some(({ name }) => NO_GAMES.has(name.toLowerCase())) ?? false;
};

/** One entry for each way to start it. */
const toKnownGames = ({ id, name, executables, third_party_skus: skus }: ListedGame): KnownGame[] => {
  const byArguments = Map.groupBy(executables ?? [], ({ arguments: cmdLine }) => cmdLine || null);
  const thirdPartySkus = skus ?? [];

  if (byArguments.size === 0) {
    return thirdPartySkus.length > 0 ? [{ id, name, executables: [], cmdLine: null, thirdPartySkus }] : [];
  }

  return [...byArguments].map(([cmdLine, programs]) => ({
    id,
    name,
    executables: programs.map((program) => program.name),
    cmdLine,
    thirdPartySkus,
  }));
};

/** The list has more than 13 MB, which would stop the page for a moment. */
addEventListener('message', async ({ data: url }: MessageEvent<string>) => {
  try {
    const response = await fetch(url);
    const games = (await response.json()) as ListedGame[];

    postMessage(games.filter((game) => !isNoGame(game)).flatMap(toKnownGames));
  } catch {
    postMessage(null);
  }
});
