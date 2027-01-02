// Every module of the app imports this file, so nothing in this folder imports the app.
import { applyPatches, type Patch } from './applyPatches';
import { replaceKept } from './replaceKept';

/** Reads or changes something at the top level of a module, by its place in the module's list. */
export type Access = (index: number, isWrite?: boolean, value?: unknown) => unknown;

/** How many names a module has. In dev mode it says which, because they change while someone works on it. */
type Names = number | string[];

interface Module {
  access: Access;
  names: Names;
}

/** Something at the top level of a module. */
export interface Place {
  /** The short id of the module. */
  id: string;

  name: string;
  index: number;
}

interface Target {
  place: Place;

  /** The oldest first. Each gets what the one before it made. */
  patches: Patch[];

  /** False until the module has run up to there. */
  isDeclared: boolean;

  original: unknown;
  current: unknown;
}

interface Found extends Pick<Place, 'id' | 'index'> {
  /** Only in dev mode. */
  name?: string;

  value: unknown;
  write: (value: unknown) => void;
}

const modules = new Map<string, Module>();

/** By the id of their module. */
const targets = new Map<string, Target[]>();

const changeListeners = new Set<() => void>();

/** Runs when something changed that the app may have used already. */
export const onPatchChange = (listener: () => void) => {
  changeListeners.add(listener);

  return () => changeListeners.delete(listener);
};

/** Undefined for what a module that still runs hasn't declared yet, which only dev mode complains about. */
const readSafely = (access: Access, index: number) => {
  try {
    return access(index);
  } catch {
    return undefined;
  }
};

const getIndex = ({ id, name, index }: Place) => {
  const names = modules.get(id)?.names;

  return Array.isArray(names) ? names.indexOf(name) : index;
};

/** Undefined while the module hasn't run. */
export const readPlace = (place: Place) => modules.get(place.id)?.access(getIndex(place));

export const isLoaded = ({ id }: Place) => modules.has(id);

/** Every value of the modules that have run. */
export const readAll = function* (): Generator<Found> {
  for (const [id, { access, names }] of modules) {
    const count = Array.isArray(names) ? names.length : names;

    for (let index = 0; index < count; index += 1) {
      yield {
        id,
        index,
        name: Array.isArray(names) ? names[index] : undefined,
        value: readSafely(access, index),
        write: (value) => access(index, true, value),
      };
    }
  }
};

const write = (target: Target, value: unknown) => {
  modules.get(target.place.id)?.access(getIndex(target.place), true, value);
  target.current = value;
};

/** When the module just ran up to it. Nothing could have kept it yet. */
const declare = (target: Target) => {
  target.original = readPlace(target.place);
  target.isDeclared = true;
  write(target, applyPatches(target.original, target.patches, target.place.name));
};

interface Change {
  place: Place;
  old: unknown;
}

/** By their place. Null while changes apply right away. */
let waiting: Map<string, Change> | null = null;

/** Looks through all modules, which takes a moment. */
const finishChanges = (changes: Iterable<Change>) => {
  const replaced = [...changes].map(({ place, old }) => [old, readPlace(place)] as const);

  if (replaced.length > 0) {
    replaceKept(replaced, readAll());
    changeListeners.forEach((listener) => listener());
  }
};

/** Adds or undoes many patches at once, which is a lot faster than one after the other. */
export const batchPatches = (action: () => void) => {
  if (waiting) {
    action();

    return;
  }

  const changes = new Map<string, Change>();

  waiting = changes;

  try {
    action();
  } finally {
    waiting = null;
    finishChanges(changes.values());
  }
};

/** When the app may have used it already. */
const update = (target: Target) => {
  const { place, current: old } = target;
  const key = `${place.id} ${place.name}`;

  write(target, applyPatches(target.original, target.patches, place.name));

  if (!waiting) {
    finishChanges([{ place, old }]);
  } else if (!waiting.has(key)) {
    waiting.set(key, { place, old });
  }
};

/**
 * Modules call it before anything else. Only the ones that have patches get a function back, which patches the value at
 * an index, or all that are left.
 */
export const register = (id: string, access: Access, names: Names) => {
  modules.set(id, { access, names });

  const own = targets.get(id);

  // Hot reload runs a module again.
  own?.forEach((target) => {
    target.isDeclared = false;
  });

  return (
    own &&
    ((index?: number) =>
      own
        .filter((target) => !target.isDeclared && (index === undefined || getIndex(target.place) === index))
        .forEach(declare))
  );
};

const addTarget = (place: Place): Target => {
  const isDeclared = modules.has(place.id);
  const original = isDeclared ? readPlace(place) : undefined;
  const target: Target = { place, patches: [], isDeclared, original, current: original };

  targets.set(place.id, [...(targets.get(place.id) ?? []), target]);

  return target;
};

const removeTarget = ({ place }: Target) => {
  const rest = targets.get(place.id)?.filter((other) => other.place.name !== place.name) ?? [];

  if (rest.length) {
    targets.set(place.id, rest);
  } else {
    targets.delete(place.id);
  }
};

/** Returns a function that undoes this patch, and leaves the ones of others. */
export const addPatch = (place: Place, patch: Patch) => {
  const target = targets.get(place.id)?.find((other) => other.place.name === place.name) ?? addTarget(place);

  target.patches.push(patch);

  if (target.isDeclared) {
    update(target);
  }

  return () => {
    const index = target.patches.indexOf(patch);

    if (index === -1) {
      return;
    }

    target.patches.splice(index, 1);

    if (target.isDeclared) {
      update(target);
    }

    if (!target.patches.length) {
      removeTarget(target);
    }
  };
};

/** The plugins that patch something at the moment. */
export const getPatching = () => {
  return new Set([...targets.values()].flat().flatMap(({ patches }) => patches.map(({ plugin }) => plugin)));
};
