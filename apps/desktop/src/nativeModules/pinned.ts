import pins from './pins.json';
import type { ModuleName, ModuleToInstall, PinnedModule } from './types';

const system = `${process.platform}-${process.arch}`;

/** The modules for this computer. None where Discord has none. */
export const PINNED_MODULES: ModuleToInstall[] = Object.entries(
  (pins as Record<string, Record<ModuleName, PinnedModule>>)[system] ?? {},
).map(([name, pinned]) => ({ name: name as ModuleName, ...pinned }));
