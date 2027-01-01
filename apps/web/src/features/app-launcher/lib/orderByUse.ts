import { getSnowflakeTime, scoreUse, type AppAuthorization, type RankedUse } from '@discord/core';
import type { LauncherApp } from './types';

const COMMANDS_SCOPE = 'applications.commands';

const getLatest = <Item>(items: Item[], getTime: (item: Item) => number) => {
  return items.reduce<Item | undefined>((latest, item) => {
    return latest === undefined || getTime(item) > getTime(latest) ? item : latest;
  }, undefined);
};

/** What the user used last comes first, then what they use the most. Adding an app counts as using it. */
export const orderByUse = (
  apps: LauncherApp[],
  uses: RankedUse[],
  authorizations: AppAuthorization[] = [],
): LauncherApp[] => {
  const known = new Map(uses.map((use) => [use.key, use]));
  const shownIds = new Set(apps.map(({ id }) => id));

  const added = authorizations.filter(({ scopes, application }) => {
    return scopes.includes(COMMANDS_SCOPE) && !shownIds.has(application.id);
  });

  const addedTimes = new Map(added.map(({ id, application }) => [application.id, getSnowflakeTime(id)]));
  const all = [...apps, ...added.map(({ application }) => application)];

  const getTime = ({ id }: LauncherApp) =>
    Math.max(addedTimes.get(id) ?? -Infinity, known.get(id)?.lastUse ?? -Infinity);

  const getScore = ({ id }: LauncherApp) => {
    const addedTime = addedTimes.get(id);

    return known.get(id)?.score ?? (addedTime === undefined ? 0 : scoreUse('application', addedTime));
  };

  const latest = getLatest(all, getTime);

  return all.toSorted((a, b) => {
    return Number(b === latest) - Number(a === latest) || getScore(b) - getScore(a) || a.name.localeCompare(b.name);
  });
};
