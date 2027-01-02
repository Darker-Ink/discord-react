import { applyPatches, type Patch } from './applyPatches';
import { findPlace } from './names';
import { addPatch, isLoaded, readPlace } from './registry';

/** Replaces something at the top level of a module. Returns a function that undoes it. */
export const patch = (path: string, name: string, options: Patch) => addPatch(findPlace(path, name), options);

/** What something at the top level of a module is now. */
export const getValue = (path: string, name: string) => {
  const place = findPlace(path, name);

  if (!isLoaded(place)) {
    throw new Error(`${path} isn't loaded yet, so there's no ${name}.`);
  }

  return readPlace(place) as never;
};

interface MethodPatches {
  original: unknown;

  /** False when it's from the prototype. */
  isOwn: boolean;

  patches: Patch[];
}

const patchedMethods = new WeakMap<object, Map<PropertyKey, MethodPatches>>();

const findMethod = (target: object, key: PropertyKey): MethodPatches => {
  const methods = patchedMethods.get(target) ?? new Map<PropertyKey, MethodPatches>();

  const method = methods.get(key) ?? {
    original: Reflect.get(target, key),
    isOwn: Object.hasOwn(target, key),
    patches: [],
  };

  patchedMethods.set(target, methods.set(key, method));

  return method;
};

const update = (target: object, key: PropertyKey, { original, isOwn, patches }: MethodPatches) => {
  if (!patches.length) {
    patchedMethods.get(target)?.delete(key);

    return isOwn ? Reflect.set(target, key, original) : Reflect.deleteProperty(target, key);
  }

  // What a method does isn't known from its name, so it's treated like any other function.
  return Reflect.set(target, key, applyPatches(original, patches, ''));
};

/** The same for a property of an object, like an action of a store or something of the browser. */
export const patchMethod = (target: object, key: PropertyKey, options: Patch) => {
  const method = findMethod(target, key);

  method.patches.push(options);
  update(target, key, method);

  return () => {
    const index = method.patches.indexOf(options);

    if (index !== -1) {
      method.patches.splice(index, 1);
      update(target, key, method);
    }
  };
};
