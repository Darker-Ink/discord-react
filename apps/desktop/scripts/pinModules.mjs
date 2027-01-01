/**
 * Writes down which of Discord's native modules the app gets: `pnpm --filter @discord/desktop pin:modules`. Their files
 * aren't in the repo. The app downloads exactly these from Discord when it starts, and refuses anything else.
 */
import { writeFile } from 'node:fs/promises';

const CHANNEL = 'canary';

/** The ones that the app uses. */
const MODULES = ['discord_voice', 'discord_utils'];

/** Node's names for a system, and Discord's. */
const SYSTEMS = {
  'win32-x64': ['win', 'x64'],
  'win32-arm64': ['win', 'arm64'],
  'darwin-x64': ['osx', 'x64'],
  'darwin-arm64': ['osx', 'arm64'],
  'linux-x64': ['linux', 'x64'],
};

const pinSystem = async ([platform, arch]) => {
  const query = new URLSearchParams({ channel: CHANNEL, platform, arch });
  const response = await fetch(`https://updates.discord.com/distributions/app/manifests/latest?${query}`);

  if (!response.ok) {
    throw new Error(`${platform} ${arch}: ${response.status}`);
  }

  const { full, modules } = await response.json();

  const pinned = MODULES.map((name) => {
    const { module_version: version, url, package_sha256: sha256, package_size: size } = modules[name].full;

    return [name, { version: [...full.host_version, version].join('.'), url, sha256, size }];
  });

  return Object.fromEntries(pinned);
};

const entries = await Promise.all(
  Object.entries(SYSTEMS).map(async ([system, names]) => [system, await pinSystem(names)]),
);

await writeFile(
  new URL('../src/nativeModules/pins.json', import.meta.url),
  `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`,
);
