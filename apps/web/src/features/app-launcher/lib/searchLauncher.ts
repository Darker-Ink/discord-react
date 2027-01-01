import type { LauncherApp, FoundCommand } from './types';

type Test<Item> = (item: Item) => boolean;

/** Puts items into the first test that they pass, and sorts them in it. What passes none is left out. */
const sortIntoTests = <Item>(items: Item[], tests: Test<Item>[], compare: (a: Item, b: Item) => number) => {
  const groups = tests.map((): Item[] => []);

  items.forEach((item) => {
    groups[tests.findIndex((test) => test(item))]?.push(item);
  });

  return groups.flatMap((group) => group.sort(compare));
};

const getNames = ({ command }: FoundCommand) => [command.untranslatedName, command.displayName];

const getOptionNames = ({ command }: FoundCommand) => {
  return (command.options ?? []).flatMap(({ name, serverLocalizedName }) => [name, serverLocalizedName ?? name]);
};

/** Names first, then the names of the options. */
export const searchCommands = (
  commands: FoundCommand[],
  query: string,
  getUseScore: (found: FoundCommand) => number,
) => {
  const [firstWord, ...rest] = query.split(' ');

  return sortIntoTests(
    commands,
    [
      (found) => getNames(found).some((name) => name.startsWith(query)),

      (found) => {
        return getNames(found).some((name) => {
          return name.startsWith(firstWord) && name.split(' ').slice(1).join(' ').startsWith(rest.join(' '));
        });
      },

      (found) => getNames(found).some((name) => name.includes(query)),

      (found) => {
        return getOptionNames(found).some((option) => {
          return [option, ...getNames(found).map((name) => `${name} ${option}`)].some((text) => text.startsWith(query));
        });
      },

      (found) => getOptionNames(found).some((option) => option.includes(query)),
    ],
    (a, b) => getUseScore(b) - getUseScore(a) || a.command.displayName.localeCompare(b.command.displayName),
  );
};

/** Names first, then descriptions. */
export const searchApps = (apps: LauncherApp[], query: string, getUseScore: (app: LauncherApp) => number) => {
  const text = query.toLocaleLowerCase();
  const getName = ({ name }: LauncherApp) => name.toLocaleLowerCase();
  const getDescription = ({ description }: LauncherApp) => description?.toLocaleLowerCase() ?? '';

  return sortIntoTests(
    apps,
    [
      (app) => getName(app).startsWith(text),
      (app) => getName(app).includes(text),
      (app) => getDescription(app).startsWith(text),
      (app) => getDescription(app).includes(text),
    ],
    (a, b) => getUseScore(b) - getUseScore(a) || a.name.localeCompare(b.name),
  );
};
