import { add } from './commands/add.ts';
import { find } from './commands/find.ts';
import { prune } from './commands/prune.ts';
import { sync } from './commands/sync.ts';
import { getAllMessageNames, readMessages } from './database.ts';
import { readSource, restoreRealNames } from './source.ts';
import { writeTypes } from './writeTypes.ts';
import { LOCALES } from '../src/locales.ts';

const HELP = `
pnpm messages find <all.json> <text or name>...      looks for messages
pnpm messages add <all.json> <area> <name>...        adds messages in every language, NAME=id for ones without a name
pnpm messages sync <all.json>                        writes every language again
pnpm messages prune <all.json> [area]...             removes messages that aren't used
pnpm messages types                                  makes the types of t
`;

const [command, file, ...rest] = process.argv.slice(2);
const locales = Object.keys(LOCALES);

const run = async () => {
  if (command === 'types') {
    readMessages();
    writeTypes();

    return;
  }

  if (!file || !['find', 'add', 'sync', 'prune'].includes(command ?? '')) {
    console.log(HELP);

    return;
  }

  const source = readSource(file);

  readMessages();
  restoreRealNames(source, getAllMessageNames());

  switch (command) {
    case 'find':
      return find(source, rest);

    case 'add':
      return add(source, locales, rest);

    case 'sync':
      return sync(source, locales);

    case 'prune':
      return prune(source, locales, rest);
  }
};

try {
  await run();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
